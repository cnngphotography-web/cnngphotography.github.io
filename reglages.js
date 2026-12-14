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

/* SUIVI DES DEMANDES : chaque clic sur « WhatsApp » ou « E-mail » d'un formulaire est noté
   dans le tableau Google (onglet « Demandes »), avec une alerte par e-mail. */
const SUIVI_URL = "https://script.google.com/macros/s/AKfycbwD2aQGvXZ-Rp08_VcIW6AsAY51RZeLkZCOlEIXuAZR2ygNYvqL1BQ-IWWMZaPxLnIJzA/exec";
function noterDemande(d){
  try {
    const tel = d.tel || (document.getElementById("tel") || {}).value || "";
    fetch(SUIVI_URL, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ type: "demande", canal: d.canal === "wa" ? "WhatsApp" : "E-mail", sujet: d.sujet || document.title, prenom: d.prenom || "", tel, message: String(d.message || "").slice(0, 3000), conv: window.CNNG_CONV || "", page: location.pathname }) }).catch(() => {});
  } catch(e) {}
}
