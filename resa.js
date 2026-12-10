/* Bloc de réservation des pages séances : formules et prix, options, créneau dans un calendrier,
   et barre d'envoi collée en bas du formulaire (prix estimé + boutons toujours visibles).
   Les prix, options et créneaux viennent de reglages.js (le même fichier que l'accueil).
   Utilisation : <div id="resa" data-presta="couple" data-options="0,1" data-slots="1"></div>
   Au moment d'envoyer : RESA.lines() renvoie les lignes du message. */
(() => {
  "use strict";
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const eur = n => n.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + " €";

  // Barre d'envoi : sur toutes les pages qui ont le formulaire de devis
  const form = document.getElementById("devis"), send = form && form.querySelector(".send"), err = document.getElementById("err");
  let totEl = null;
  if (send) {
    const foot = document.createElement("div");
    foot.className = "foot";
    send.parentNode.insertBefore(foot, send);
    if (document.getElementById("resa")) { totEl = document.createElement("div"); totEl.className = "tot"; foot.appendChild(totEl); }
    if (err) foot.appendChild(err);
    foot.appendChild(send);
    const wa = send.querySelector('[data-via="wa"]'), ml = send.querySelector('[data-via="mail"]');
    if (wa) wa.innerHTML = '<span class="lg">Envoyer sur WhatsApp</span><span class="sm">WhatsApp</span>';
    if (ml) ml.innerHTML = '<span class="lg">Envoyer par email</span><span class="sm">Email</span>';
  }

  const box = document.getElementById("resa");
  if (!box || typeof PRESTATIONS === "undefined") return;
  const p = PRESTATIONS.find(x => x.id === box.dataset.presta);
  if (!p) return;
  const optIdx = (box.dataset.options || "").split(",").filter(x => x !== "").map(Number).filter(i => OPTIONS[i]);
  const withSlots = box.dataset.slots === "1";
  const acompte = typeof ACOMPTE === "number" ? ACOMPTE : 0.3;

  // Créneaux : mêmes règles que l'accueil (HORAIRES, FERMES, EXTRA, SEMAINES)
  const iso = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  const dispo = {};
  if (withSlots) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1);
    for (let i = 0; i < SEMAINES * 7; i++) {
      const k = iso(d), h = EXTRA[k] || HORAIRES[d.getDay()];
      if (h && !FERMES.includes(k)) dispo[k] = h;
      d.setDate(d.getDate() + 1);
    }
  }
  const keys = Object.keys(dispo).sort();

  box.innerHTML = `
      <div class="f"${p.formules.length === 1 ? " hidden" : ""}><span class="lbl">La formule</span>
        <div class="chips">${p.formules.map((f, i) => `<input type="radio" name="rfo" id="rf${i}" value="${i}"${i === 0 ? " checked" : ""}><label for="rf${i}">${esc(f[0])} <b class="pz">${f[2] ? "dès " : ""}${eur(f[1])}</b></label>`).join("")}</div></div>
      ${optIdx.length ? `<div class="f"><span class="lbl">Options <small>(facultatif)</small></span>
        <div class="chips">${optIdx.map(i => `<input type="checkbox" name="rop" id="ro${i}" value="${i}"><label for="ro${i}">${esc(OPTIONS[i][0])} <b class="pz">+ ${eur(OPTIONS[i][1])}</b></label>`).join("")}</div></div>` : ""}
      ${withSlots ? `<div class="f"><span class="lbl">Votre créneau</span>
        <button type="button" class="pick" id="rPick" aria-expanded="false" aria-controls="rCal">Choisir un jour et une heure</button>
        <div class="cal" id="rCal" hidden>
          <div class="mh"><button type="button" id="rPrev" aria-label="Mois précédent">‹</button><span id="rMonth"></span><button type="button" id="rNext" aria-label="Mois suivant">›</button></div>
          <div class="g" id="rGrid"></div>
          <div class="hours" id="rHours"></div>
          <button type="button" class="other" id="rOther">Aucune date ne me convient</button>
        </div></div>` : ""}`;

  // Prix estimé (affiché dans la barre d'envoi)
  const cur = () => {
    const f = p.formules[+(box.querySelector('input[name="rfo"]:checked') || { value: 0 }).value];
    const ops = [...box.querySelectorAll('input[name="rop"]:checked')].map(i => OPTIONS[+i.value]);
    const tot = f[1] + ops.reduce((s, o) => s + o[1], 0), from = f[2] ? "dès " : "";
    return { f, ops, prix: from + eur(tot), aco: from + eur(Math.round(tot * acompte * 100) / 100) };
  };
  const paint = () => { if (!totEl) return; const c = cur(); totEl.innerHTML = `Prix estimé <b>${esc(c.prix)}</b><span>acompte ${Math.round(acompte * 100)} % : ${esc(c.aco)}</span>`; };
  box.addEventListener("change", paint);
  paint();

  // Calendrier
  let slot = { d: "", h: "" };
  const fmtD = (v, long) => new Date(v + "T12:00").toLocaleDateString("fr-FR", long ? { weekday: "long", day: "numeric", month: "long" } : { weekday: "short", day: "numeric", month: "short" });
  if (withSlots) {
    const $ = id => document.getElementById(id);
    const months = [...new Set(keys.map(k => k.slice(0, 7)))];
    let mi = 0;
    const label = () => {
      const b = $("rPick");
      b.classList.toggle("set", !!slot.d);
      b.textContent = slot.d === "autre" ? "Autre date (précisez-la dans votre message)" : slot.d ? fmtD(slot.d).replace(/\./g, "") + (slot.h ? " à " + slot.h : " · choisissez l'heure") : "Choisir un jour et une heure";
    };
    const draw = () => {
      if (!months.length) { $("rGrid").innerHTML = ""; $("rMonth").textContent = "Pas de créneau en ligne"; return; }
      const [y, m] = months[mi].split("-").map(Number);
      $("rMonth").textContent = new Date(y, m - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
      $("rPrev").disabled = mi === 0; $("rNext").disabled = mi === months.length - 1;
      const first = (new Date(y, m - 1, 1).getDay() + 6) % 7, n = new Date(y, m, 0).getDate();
      let g = ["L", "M", "M", "J", "V", "S", "D"].map(w => `<span class="wd">${w}</span>`).join("") + "<span></span>".repeat(first);
      for (let d = 1; d <= n; d++) {
        const k = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        g += dispo[k] ? `<button type="button" data-day="${k}" aria-pressed="${slot.d === k}" aria-label="${esc(fmtD(k, true))}">${d}</button>` : `<span class="x">${d}</span>`;
      }
      $("rGrid").innerHTML = g;
    };
    const hours = () => { $("rHours").innerHTML = dispo[slot.d] ? dispo[slot.d].map(h => `<button type="button" data-hour="${esc(h)}" aria-pressed="${slot.h === h}">${esc(h)}</button>`).join("") : ""; };
    const toggle = open => { $("rCal").hidden = !open; $("rPick").setAttribute("aria-expanded", String(open)); };
    $("rPick").addEventListener("click", () => toggle($("rCal").hidden));
    $("rPrev").addEventListener("click", () => { if (mi > 0) { mi--; draw(); } });
    $("rNext").addEventListener("click", () => { if (mi < months.length - 1) { mi++; draw(); } });
    $("rOther").addEventListener("click", () => { slot = { d: "autre", h: "" }; hours(); draw(); label(); toggle(false); const msg = $("msg"); if (msg) msg.focus(); });
    $("rGrid").addEventListener("click", e => { const b = e.target.closest("[data-day]"); if (!b) return; slot = { d: b.dataset.day, h: "" }; draw(); hours(); label(); });
    $("rHours").addEventListener("click", e => { const b = e.target.closest("[data-hour]"); if (!b) return; slot.h = b.dataset.hour; hours(); label(); toggle(false); });
    draw();
  }

  window.RESA = {
    formuleIndex: () => +(box.querySelector('input[name="rfo"]:checked') || { value: 0 }).value,
    lines: () => {
      const c = cur(), L = [`• Formule : ${c.f[0]}`];
      if (c.ops.length) L.push(`• Options : ${c.ops.map(o => o[0]).join(", ")}`);
      L.push(`• Prix estimé : ${c.prix} (acompte ${Math.round(acompte * 100)} % : ${c.aco})`);
      if (withSlots) L.push(`• Créneau souhaité : ${slot.d === "autre" ? "autre date (voir message)" : slot.d ? fmtD(slot.d, true) + (slot.h ? " à " + slot.h : "") : "à définir ensemble"}`);
      return L;
    }
  };
})();
