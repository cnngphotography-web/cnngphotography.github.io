/* Blog / Podcast : lecteur de la note vocale et bouton flottant */
(() => {
  const v = document.querySelector(".voix");
  if (v) {
    const src = v.dataset.audio;
    if (!src) v.hidden = true;            // pas encore de note vocale : on n'affiche pas le lecteur
    else {
      const a = new Audio(src), btn = v.querySelector("button"), bar = v.querySelector(".bar i"), d = v.querySelector(".d");
      const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>', pause = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
      const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
      btn.addEventListener("click", () => { if (a.paused) { a.play().catch(() => {}); } else a.pause(); });
      a.addEventListener("play", () => { btn.innerHTML = pause; btn.setAttribute("aria-label", "Pause"); try { window.goatcounter && goatcounter.count({ path: "podcast-ecoute" + location.pathname, title: "Note vocale écoutée", event: true }); } catch(e) {} });
      a.addEventListener("pause", () => { btn.innerHTML = play; btn.setAttribute("aria-label", "Écouter"); });
      a.addEventListener("timeupdate", () => { if (a.duration) { bar.style.width = (100 * a.currentTime / a.duration) + "%"; d.textContent = mmss(a.currentTime) + " / " + mmss(a.duration); } });
      a.addEventListener("loadedmetadata", () => { d.textContent = mmss(a.duration); });
    }
  }
  const f = document.querySelector(".flot"), cta = document.querySelector(".cta"), cover = document.querySelector(".photo.cover");
  if (f && cta) {
    const maj = () => {
      const passe = cover ? cover.getBoundingClientRect().bottom < 0 : window.scrollY > 500;
      const r = cta.getBoundingClientRect(), ctaVu = r.top < innerHeight && r.bottom > 0;
      f.classList.toggle("on", passe && !ctaVu);
    };
    addEventListener("scroll", maj, { passive: true }); maj();
  }
})();
