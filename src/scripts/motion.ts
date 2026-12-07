// Un seul IntersectionObserver pour toute la page (spec §7) : pose .is-visible une fois, au quart visible.
// Sans JS ou en mouvement réduit, rien n'anime : l'état par défaut est l'état final.
const observateur = new IntersectionObserver(
  (entrees) => {
    for (const e of entrees) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-visible');
      observateur.unobserve(e.target);
    }
  },
  { threshold: 0.25 },
);
document.querySelectorAll('[data-anime]').forEach((el) => observateur.observe(el));
