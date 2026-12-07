// <ostral-demo> : bascule data-stage sur des écrans prérendus (spec §6.1). Aucun texte n'est créé ici.
import { DUREE_RECHERCHE, etape, suivant, type Action, type Stage } from '../lib/demo-machine';

const mouvementReduit = matchMedia('(prefers-reduced-motion: reduce)');

class OstralDemo extends HTMLElement {
  #stage: Stage = 'saisie';
  #minuterie?: number;

  connectedCallback() {
    this.querySelectorAll<HTMLButtonElement>('button[disabled]').forEach(
      (b) => (b.disabled = false),
    );
    this.addEventListener('click', (e) => this.#clic(e));
    this.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.dataset.fiche) this.#fermerFiche();
    });
    // « Retracer un lot d'essai » (hero, pied de page) : l'ancre fait défiler, la démo s'ouvre.
    document.addEventListener('click', (e) => {
      if ((e.target as Element).closest('a[data-demo-lancer]')) this.#agir('retracer', false);
    });
  }

  #clic(e: Event) {
    const cible = e.target as Element;
    const action = cible.closest<HTMLElement>('[data-action]')?.dataset.action as
      Action | undefined;
    if (action) return this.#agir(action);
    const lot = cible.closest<HTMLElement>('[data-fiche-ouvrir]')?.dataset.ficheOuvrir;
    if (lot) return this.#ouvrirFiche(lot);
    if (cible.closest('[data-action-fiche="fermer"]')) return this.#fermerFiche();
    if (cible.closest('[data-action-copier]')) void this.#copier();
  }

  #ouvrirFiche(lot: string) {
    this.dataset.fiche = lot;
    for (const p of this.querySelectorAll<HTMLElement>('p[data-fiche]'))
      p.hidden = p.dataset.fiche !== lot;
    this.querySelector<HTMLElement>('[data-action-fiche="fermer"]')?.focus();
  }

  #agir(action: Action, focus = true) {
    const stage = suivant(this.#stage, action, mouvementReduit.matches);
    if (stage === this.#stage) return;
    clearTimeout(this.#minuterie);
    this.#stage = stage;
    const afficher = () => {
      this.dataset.stage = stage;
      this.dataset.etape = String(etape(stage));
      delete this.dataset.fiche;
      delete this.dataset.copie;
      this.querySelectorAll<HTMLElement>('[data-etape]').forEach((b) => {
        if (b.dataset.etape === this.dataset.etape) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
    };
    // Fondu de 200 ms entre les écrans (spec §7), sauf en mouvement réduit.
    if (document.startViewTransition && !mouvementReduit.matches)
      document.startViewTransition(afficher);
    else afficher();

    const titre = this.querySelector<HTMLElement>(`[data-ecran="${stage}"] [tabindex="-1"]`);
    const annonce = this.querySelector<HTMLElement>('[data-annonce]');
    if (annonce && titre) annonce.textContent = titre.textContent;
    if (focus)
      requestAnimationFrame(() => {
        titre?.focus({ preventScroll: true });
        // Nouvel écran : si le haut de la démo est sorti de l'écran (écran précédent plus long), on y remonte.
        const entete = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
        if (this.getBoundingClientRect().top < entete)
          this.scrollIntoView({
            block: 'start',
            behavior: mouvementReduit.matches ? 'auto' : 'smooth',
          });
      });

    if (stage === 'recherche')
      this.#minuterie = window.setTimeout(() => this.#agir('trouve'), DUREE_RECHERCHE);
  }

  #fermerFiche() {
    const lot = this.dataset.fiche;
    delete this.dataset.fiche;
    this.querySelector<HTMLElement>(`[data-fiche-ouvrir="${lot}"]`)?.focus();
  }

  async #copier() {
    const bloc = this.querySelector<HTMLElement>('[data-copie]');
    if (!bloc) return;
    try {
      await navigator.clipboard.writeText(bloc.innerText);
      this.dataset.copie = 'ok';
    } catch {
      // ERR-02 : texte sélectionné, invitation à copier au clavier.
      getSelection()?.selectAllChildren(bloc);
      this.dataset.copie = 'echec';
    }
  }
}

customElements.define('ostral-demo', OstralDemo);
