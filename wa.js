/* Bouton WhatsApp flottant — CNNG Photography */
(function () {
  var NUM = "590691260476"; // 0691 26 04 76
  var PAGES = {
    "seance-couple-guadeloupe": "séance couple",
    "seance-famille-guadeloupe": "séance famille",
    "seance-grossesse-guadeloupe": "séance grossesse",
    "seance-portrait-guadeloupe": "séance portrait",
    "photographe-mariage-guadeloupe": "photos de mariage",
    "demande-en-mariage-guadeloupe": "demande en mariage",
    "photographe-bapteme-communion-guadeloupe": "baptême / communion",
    "photographe-evenementiel-guadeloupe": "photos d'événement",
    "photographe-immobilier-guadeloupe": "photos immobilier",
    "photographe-professionnels-guadeloupe": "photos professionnelles"
  };
  var page = location.pathname.split("/").filter(Boolean)[0] || "";
  var sujet = " " + (PAGES[page] || "");
  var MSG = "Bonjour CNNG,\nMa demande :" + sujet + "\nDate (si vous en avez une) : \nLieu : \nNombre de personnes : ";
  if (document.getElementById("waFloat")) return;
  var css = document.createElement("style");
  css.textContent =
    ".wa-float{position:fixed;right:max(16px,env(safe-area-inset-right,0px));bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:40;width:56px;height:56px;border-radius:50%;background:#0A0908;border:1px solid var(--gold,#C9A86B);display:grid;place-items:center;box-shadow:0 6px 18px rgba(0,0,0,.35);transition:transform .2s,border-color .2s}" +
    ".wa-float:hover{transform:scale(1.06)}" +
    ".wa-float:focus-visible{outline:2px solid #fff;outline-offset:3px}" +
    ".wa-float svg{width:28px;height:28px;fill:#fff}" +
    "@media(min-width:900px){.wa-float{right:24px;bottom:24px}.cb-btn{bottom:92px!important}}" +
    "@media (prefers-reduced-motion:reduce){.wa-float{transition:none}.wa-float:hover{transform:none}}" +
    "@media print{.wa-float{display:none}}";
  document.head.appendChild(css);
  var a = document.createElement("a");
  a.id = "waFloat";
  a.className = "wa-float";
  a.href = "https://wa.me/" + NUM + "?text=" + encodeURIComponent(MSG);
  a.target = "_blank";
  a.rel = "noopener";
  a.setAttribute("aria-label", "Discuter avec CNNG sur WhatsApp");
  a.title = "Discuter sur WhatsApp";
  a.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.04 29C23.21 29 29 23.18 29 16S23.21 3 16.04 3Zm0 23.8c-1.95 0-3.86-.52-5.53-1.51l-.4-.24-3.96 1.04 1.06-3.86-.26-.41A10.74 10.74 0 0 1 5.3 16c0-5.92 4.82-10.74 10.74-10.74 5.91 0 10.7 4.82 10.7 10.74 0 5.92-4.79 10.8-10.7 10.8Zm5.89-8.04c-.32-.16-1.9-.94-2.2-1.05-.3-.1-.51-.16-.73.16-.21.32-.83 1.05-1.02 1.27-.19.21-.38.24-.7.08-.32-.16-1.36-.5-2.59-1.6-.96-.86-1.6-1.91-1.79-2.23-.19-.32-.02-.5.14-.65.14-.14.32-.38.48-.56.16-.19.21-.32.32-.54.1-.21.05-.4-.03-.56-.08-.16-.73-1.75-1-2.4-.26-.63-.53-.54-.73-.55h-.62c-.21 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.69 0 1.58 1.16 3.12 1.32 3.33.16.21 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.25 1.48.21 2.03.13.62-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.13-.29-.21-.61-.37Z"/></svg>';
  document.body.appendChild(a);
})();
