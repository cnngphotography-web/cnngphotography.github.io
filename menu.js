/* Menu des pages séances, construit à partir de reglages.js (PRESTATIONS) */
(() => {
  "use strict";
  const top = document.querySelector("header.top .wrap");
  if (!top || typeof PRESTATIONS === "undefined") return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const NOMS = { ceremonie: "Baptême et communion" };
  const ORDRE = ["portrait", "couple", "grossesse", "famille", "demande", "mariage", "ceremonie"];
  const items = ORDRE.map(id => PRESTATIONS.find(p => p.id === id)).filter(p => p && p.page).map(p => [NOMS[p.id] || p.nom, "../" + p.page])
    .concat([["Événementiel", "../photographe-evenementiel-guadeloupe/"], ["Immobilier", "../photographe-immobilier-guadeloupe/"]]);
  const here = location.pathname.replace(/index\.html$/, "");
  const cur = href => here.endsWith(href.replace("../", "/")) ? ' aria-current="page"' : "";
  const links = items.map(([n, h]) => `<a href="${esc(h)}"${cur(h)}>${esc(n)}</a>`).join("");
  const book = document.querySelector("[data-devis]");
  const label = book ? book.textContent.trim() : "Réserver";
  const back = top.querySelector("a.back"); if (back) back.remove();
  const jd = new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
  const jeu = jd >= "2026-12-14" && jd <= "2026-12-25";
  const jeuLien = jeu ? `<a href="../jeu.html" class="jlien" data-goatcounter-click="menu-jeu">Jeu de Noël <span class="jpill">À gagner</span></a>` : "";
  if (jeu) document.body.classList.add("jeu");
  top.insertAdjacentHTML("beforeend", `
    <nav class="snav" aria-label="Menu">
      <div class="dd"><button type="button" aria-expanded="false" aria-haspopup="true">Séances</button><div class="ddm">${links}</div></div>
      ${jeuLien}<a href="../#cadeau">Carte cadeau</a><a href="../blog/">Blog</a>
      ${book ? `<button type="button" class="btn sres" data-menu-book>${esc(label)}</button>` : ""}
    </nav>
    <button type="button" class="sburger" aria-label="Ouvrir le menu" aria-expanded="false"><span></span><span></span></button>`);
  document.body.insertAdjacentHTML("beforeend", `
    <div class="spanel" role="dialog" aria-modal="true" aria-label="Menu">
      <div class="ph"><a class="logo" href="../">CNNG</a><button type="button" data-menu-close aria-label="Fermer le menu">×</button></div>
      <p class="k">Nos séances</p><div class="list">${links}</div>
      <p class="k">Et aussi</p><div class="list">${jeuLien}<a href="../#cadeau">Carte cadeau</a><a href="../blog/">Blog</a><a href="../">Accueil</a></div>
      ${book ? `<button type="button" class="btn" data-menu-book>${esc(label)}</button>` : ""}
    </div>`);
  const dd = top.querySelector(".dd"), ddb = dd.querySelector("button"), panel = document.querySelector(".spanel"), burger = top.querySelector(".sburger");
  const setDD = o => { dd.classList.toggle("open", o); ddb.setAttribute("aria-expanded", String(o)); };
  ddb.addEventListener("click", e => { e.stopPropagation(); setDD(!dd.classList.contains("open")); });
  document.addEventListener("click", e => { if (!e.target.closest(".dd")) setDD(false); });
  const setPanel = o => { panel.classList.toggle("on", o); burger.setAttribute("aria-expanded", String(o)); document.body.style.overflow = o ? "hidden" : ""; };
  burger.addEventListener("click", () => setPanel(true));
  panel.addEventListener("click", e => { if (e.target.closest("[data-menu-close], a")) setPanel(false); });
  document.addEventListener("click", e => { if (e.target.closest("[data-menu-book]")) { setPanel(false); if (book) book.click(); } });
  addEventListener("keydown", e => { if (e.key === "Escape") { setDD(false); setPanel(false); } });
})();
