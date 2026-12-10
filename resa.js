/* Bloc de réservation des pages séances : formules et prix, options, prix estimé, créneaux.
   Les prix, options et créneaux viennent de reglages.js (le même fichier que l'accueil).
   Utilisation : <div id="resa" data-presta="couple" data-options="0,1" data-slots="1"></div>
   Puis, au moment d'envoyer : RESA.lines() renvoie les lignes du message. */
(() => {
  "use strict";
  const box = document.getElementById("resa");
  if (!box || typeof PRESTATIONS === "undefined") return;
  const p = PRESTATIONS.find(x => x.id === box.dataset.presta);
  if (!p) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const eur = n => n.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + " €";
  const optIdx = (box.dataset.options || "").split(",").filter(x => x !== "").map(Number).filter(i => OPTIONS[i]);
  const withSlots = box.dataset.slots === "1";
  const acompte = typeof ACOMPTE === "number" ? ACOMPTE : 0.3;

  // Créneaux : mêmes règles que l'accueil (HORAIRES, FERMES, EXTRA, SEMAINES)
  const iso = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  const creneaux = () => {
    const out = [], d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1);
    for (let i = 0; i < SEMAINES * 7; i++) {
      const k = iso(d), h = EXTRA[k] || HORAIRES[d.getDay()];
      if (h && !FERMES.includes(k)) out.push({ k, h, lbl: d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }).replace(".", "").replace(/^./, m => m.toUpperCase()) });
      d.setDate(d.getDate() + 1);
    }
    return out;
  };
  const C = withSlots ? creneaux() : [];

  box.innerHTML = `
      <div class="f"><span class="lbl">La formule</span>
        <div class="chips">${p.formules.map((f, i) => `<input type="radio" name="rfo" id="rf${i}" value="${i}"${i === 0 ? " checked" : ""}><label for="rf${i}">${esc(f[0])} <b class="pz">${f[2] ? "dès " : ""}${eur(f[1])}</b></label>`).join("")}</div></div>
      ${optIdx.length ? `<div class="f"><span class="lbl">Options <small>(facultatif)</small></span>
        <div class="chips">${optIdx.map(i => `<input type="checkbox" name="rop" id="ro${i}" value="${i}"><label for="ro${i}">${esc(OPTIONS[i][0])} <b class="pz">+ ${eur(OPTIONS[i][1])}</b></label>`).join("")}</div></div>` : ""}
      <div class="sum" aria-live="polite"><span>Prix estimé</span><b id="rTot"></b><small id="rAco"></small><small>Le prix final vous est confirmé par devis.</small></div>
      ${withSlots ? `<div class="f"><span class="lbl">Votre créneau</span>
        <div class="days" role="group" aria-label="Choisissez un jour">${C.map(c => `<button type="button" data-day="${c.k}" aria-pressed="false">${esc(c.lbl)}</button>`).join("")}<button type="button" data-day="autre" aria-pressed="false">Autre date</button></div>
        <div class="hours" id="rHours"></div>
        <small id="rAutre" hidden>Indiquez la date qui vous arrange dans votre message.</small></div>` : ""}`;

  let slot = { d: "", h: "" };
  const cur = () => {
    const f = p.formules[+(box.querySelector('input[name="rfo"]:checked') || { value: 0 }).value];
    const ops = [...box.querySelectorAll('input[name="rop"]:checked')].map(i => OPTIONS[+i.value]);
    const tot = f[1] + ops.reduce((s, o) => s + o[1], 0), from = f[2] ? "à partir de " : "";
    return { f, ops, prix: from + eur(tot), aco: from + eur(Math.round(tot * acompte * 100) / 100) };
  };
  const paint = () => { const c = cur(); document.getElementById("rTot").textContent = c.prix; document.getElementById("rAco").textContent = `Acompte de ${Math.round(acompte * 100)} % : ${c.aco}`; };
  box.addEventListener("change", paint);
  box.addEventListener("click", e => {
    const dy = e.target.closest("[data-day]"), hr = e.target.closest("[data-hour]");
    if (dy) {
      slot = { d: dy.dataset.day, h: "" };
      box.querySelectorAll("[data-day]").forEach(b => b.setAttribute("aria-pressed", String(b === dy)));
      const c = C.find(x => x.k === slot.d);
      document.getElementById("rHours").innerHTML = c ? c.h.map(h => `<button type="button" data-hour="${esc(h)}" aria-pressed="false">${esc(h)}</button>`).join("") : "";
      document.getElementById("rAutre").hidden = slot.d !== "autre";
    }
    if (hr) { slot.h = hr.dataset.hour; box.querySelectorAll("[data-hour]").forEach(b => b.setAttribute("aria-pressed", String(b === hr))); }
  });
  paint();

  const fmtD = v => new Date(v + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  window.RESA = {
    formuleIndex: () => +(box.querySelector('input[name="rfo"]:checked') || { value: 0 }).value,
    hasSlot: () => !!slot.d,
    lines: () => {
      const c = cur(), L = [`• Formule : ${c.f[0]}`];
      if (c.ops.length) L.push(`• Options : ${c.ops.map(o => o[0]).join(", ")}`);
      L.push(`• Prix estimé : ${c.prix} (acompte ${Math.round(acompte * 100)} % : ${c.aco})`);
      if (withSlots) L.push(`• Créneau souhaité : ${slot.d === "autre" ? "autre date (voir message)" : slot.d ? fmtD(slot.d) + (slot.h ? " à " + slot.h : "") : "à définir ensemble"}`);
      return L;
    }
  };
})();
