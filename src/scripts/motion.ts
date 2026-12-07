// Un seul IntersectionObserver pour toute la page (spec §7), au quart visible :
// - [data-anime] reçoit .is-visible une fois ;
// - [data-boucle] reçoit data-hors-ecran tant qu'il est hors de l'écran (ses boucles s'arrêtent) ;
// - [data-reveal] fait entrer ses enfants un par un (exceptions.css) ;
// - [data-brassage] fait défiler des chiffres au hasard avant de se poser sur la valeur.
// Sans JS ou en mouvement réduit, rien n'anime : l'état par défaut est l'état final.
const mouvement = matchMedia('(prefers-reduced-motion: no-preference)').matches;

const observateur = new IntersectionObserver(
  (entrees) => {
    for (const e of entrees) {
      const el = e.target as HTMLElement;
      if (el.hasAttribute('data-boucle')) el.toggleAttribute('data-hors-ecran', !e.isIntersecting);
      if (!e.isIntersecting) continue;
      if (el.hasAttribute('data-anime')) el.classList.add('is-visible');
      if (el.dataset.reveal === 'attente') el.dataset.reveal = 'vu';
      if (el.hasAttribute('data-brassage')) brasser(el);
      if (!el.hasAttribute('data-boucle')) observateur.unobserve(el);
    }
  },
  { threshold: 0.25 },
);
document.querySelectorAll('[data-anime], [data-boucle]').forEach((el) => observateur.observe(el));

if (mouvement) {
  // Seuls les groupes encore sous l'écran attendent : ce qui est déjà visible au chargement ne clignote pas.
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((groupe) => {
    if (groupe.getBoundingClientRect().top < innerHeight) return;
    [...groupe.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--i', `${i}`));
    groupe.dataset.reveal = 'attente';
    observateur.observe(groupe);
  });

  // Le texte lu reste la valeur exacte ; seul un double masqué aux lecteurs d'écran défile.
  document.querySelectorAll<HTMLElement>('[data-brassage]').forEach((el) => {
    const valeur = el.textContent ?? '';
    const lu = document.createElement('span');
    lu.className = 'visually-hidden';
    lu.textContent = valeur;
    const vu = document.createElement('span');
    vu.setAttribute('aria-hidden', 'true');
    vu.textContent = valeur;
    el.replaceChildren(lu, vu);
    observateur.observe(el);
  });
}

// Bouton pause des boucles (WCAG 2.2.2) : bascule data-pause sur la zone qui le contient.
document.querySelectorAll<HTMLButtonElement>('[data-bouton-pause]').forEach((b) => {
  b.hidden = false;
  b.addEventListener('click', () => b.closest('[data-boucle]')?.toggleAttribute('data-pause'));
});

/** Chiffres tirés au hasard, puis posés un à un de gauche à droite en 900 ms. */
function brasser(el: HTMLElement) {
  const vu = el.querySelector<HTMLElement>('[aria-hidden="true"]');
  const valeur = el.querySelector('.visually-hidden')?.textContent;
  if (!vu || !valeur) return;
  const caracteres = [...valeur];
  const rangs = caracteres.flatMap((c, i) => (/\d/.test(c) ? [i] : []));
  const debut = performance.now();
  const image = (t: number) => {
    const p = Math.min((t - debut) / 900, 1);
    vu.textContent = caracteres
      .map((c, i) => {
        const k = rangs.indexOf(i);
        return k < 0 || p >= (k + 1) / rangs.length ? c : String(Math.floor(Math.random() * 10));
      })
      .join('');
    if (p < 1) requestAnimationFrame(image);
  };
  requestAnimationFrame(image);
}
