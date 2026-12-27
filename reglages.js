/* ====== RÉGLAGES CNNG Photography ======
   Ce fichier est lu par l'accueil ET par toutes les pages séances.
   Changer un prix, fermer un jour ou ouvrir un créneau ici le change partout. */
const WHATSAPP = "590691260476";               // ton numéro WhatsApp : 0691 26 04 76 → 590691260476
const EMAIL = "cnngphotography@gmail.com";       // ← l'adresse qui reçoit les demandes par e-mail
const ACOMPTE = 0.30;

/* ====== CRÉNEAUX : les week-ends s'ouvrent tout seuls, les dates passées disparaissent ======
   Pour fermer un jour, ajoute-le dans FERMES (format AAAA-MM-JJ). Pour ouvrir un jour de semaine, ajoute-le dans EXTRA. */
const HORAIRES = {6:["7h","9h","11h","13h","15h","16h30"]};   // 6 = samedi (pour ouvrir le dimanche : 0:["14h","16h30"])
const FERMES = ["2026-12-12","2026-12-24","2026-12-25","2026-12-31","2027-01-01"];
const EXTRA = {};          // ex. {"2027-02-13":["9h","11h"]}
const SEMAINES = 8;        // combien de semaines à l'avance on affiche

/* PRESTATIONS : prix, formules, photos (images/...). true = « à partir de ». photo:"" = tuile sans photo. page = sa page détaillée */
const PRESTATIONS = [
  {id:"portrait", page:"seance-portrait-guadeloupe/", nom:"Portrait", photo:"images/portrait.jpg", pos:"50% 35%", formules:[["1 heure",120],["2 heures",180]]},
  {id:"couple", page:"seance-couple-guadeloupe/", nom:"Couple", photo:"images/couple-plage.jpg", pos:"45% 50%", formules:[["Séance couple",180,true]]},
  {id:"demande", page:"demande-en-mariage-guadeloupe/", nom:"Demande en mariage", photo:"images/demande-genou.jpg", pos:"55% 55%", formules:[["Captation",390,true],["Organisation et captation",590,true]]},
  {id:"mariage", page:"photographe-mariage-guadeloupe/", nom:"Mariage", photo:"images/mariage.jpg", pos:"50% 30%", formules:[["Mairie ou église",449,true],["Formule complète",1200,true]]},
  {id:"grossesse", page:"seance-grossesse-guadeloupe/", nom:"Grossesse", photo:"images/grossesse-ventre.jpg", pos:"45% 40%", formules:[["En extérieur",140],["En studio",170]]},
  {id:"famille", page:"seance-famille-guadeloupe/", nom:"Famille", photo:"images/famille-groupe.jpg", pos:"66% 50%", formules:[["Séance famille",240,true]], info:"Selon le nombre de personnes"},
  {id:"ceremonie", page:"photographe-bapteme-communion-guadeloupe/", nom:"Cérémonie religieuse", photo:"images/ceremonie-signature.jpg", pos:"12% 45%", formules:[["La cérémonie",170],["Formule complète",299]], info:"Baptême, communion, confirmation, profession de foi"}
];
const OPTIONS = [["Séance en studio",55],["Heure supplémentaire",60]];
const SUR_DEVIS = ["Photos supplémentaires","Photos non retouchées","Création de contenu","Vidéaste","Appareil photo instantané","Déplacement","Tirages photo","Album","Cadre"];


/* DEMANDES : le bouton « Envoyer ma demande » enregistre la demande dans le tableau Google
   (onglet « Demandes ») et prévient CNNG par e-mail. Ensuite, la personne peut continuer sur WhatsApp. */
const SUIVI_URL = "https://script.google.com/macros/s/AKfycbwD2aQGvXZ-Rp08_VcIW6AsAY51RZeLkZCOlEIXuAZR2ygNYvqL1BQ-IWWMZaPxLnIJzA/exec";
const lienWhatsApp = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const lienEmail = (sujet, text) => `mailto:${EMAIL}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(text)}`;
function suiviDemande(ref, canal){
  try { fetch(SUIVI_URL, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: "suivi", ref, canal }) }).catch(() => {}); } catch(e) {}
}
// o = { message, sujet, prenom, tel, box (où afficher la réponse), bouton, classeWa, avant (fonction appelée si c'est bon) }
async function envoyerDemande(o){
  const e = x => String(x).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ref = Math.random().toString(36).slice(2, 8).toUpperCase();
  if (o.bouton) { o.bouton.disabled = true; o.bouton.dataset.txt = o.bouton.textContent; o.bouton.textContent = "Envoi en cours…"; }
  let ok = false;
  try {
    const r = await fetch(SUIVI_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ type: "demande", ref, canal: "Formulaire", sujet: o.sujet || document.title, prenom: o.prenom || "", tel: o.tel || "", email: o.email || "", message: String(o.message || "").slice(0, 3000), conv: window.CNNG_CONV || "", page: location.pathname }) });
    const j = await r.json(); ok = !!(j && j.ok);
  } catch(err) { ok = false; }
  if (o.bouton) { o.bouton.disabled = false; o.bouton.textContent = o.bouton.dataset.txt; }
  const texteWa = o.message + "\n\n(Réf. de ma demande : " + ref + ")";
  if (ok) {
    if (o.avant) o.avant();
    o.box.innerHTML = `<h3>Merci${o.prenom ? " " + e(o.prenom) : ""} !</h3>
      <p>Ta demande est bien reçue. On te recontacte sous 48 h.</p>${o.email ? `<p style="margin-top:10px">Un e-mail de confirmation t’attend dans ta boîte. Tu ne le vois pas ? Il s’est peut-être glissé dans tes spams.</p>` : ""}
      <p style="margin-top:18px">Pour un échange plus rapide :</p>
      <a class="${o.classeWa || "btn"}" id="suiteWa" href="${lienWhatsApp(texteWa)}" target="_blank" rel="noopener" style="width:100%;margin-top:8px">Continuer sur WhatsApp</a>`;
    o.box.querySelector("#suiteWa").addEventListener("click", () => suiviDemande(ref, "Formulaire + WhatsApp"));
    o.box.hidden = false; o.box.classList.add("on");
    o.box.scrollIntoView({ behavior: "smooth", block: "center" });
    return true;
  }
  // Pas de connexion au tableau : on propose l'envoi direct, comme avant
  const err = o.erreur || o.box;
  err.hidden = false;
  err.innerHTML = `<p>Oups, ta demande n'a pas pu être enregistrée (connexion). Envoie-la directement :</p>
    <div class="send" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px"><a class="${o.classeWa || "btn"}" href="${lienWhatsApp(o.message)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn" href="${lienEmail(o.sujet || document.title, o.message)}">E-mail</a></div>`;
  return false;
}
