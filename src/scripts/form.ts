// <ostral-form> : tri en direct et validation (spec §6.2) ; une demande valide ouvre la modale du projet d'étude (copie §12).
import { classer, valider, type Champ, type Reponses } from '../lib/form';
import { ouvrirModale } from './modale';

class OstralForm extends HTMLElement {
  #form = this.querySelector('form')!;
  #soumis = false;

  connectedCallback() {
    this.#form.querySelector<HTMLButtonElement>('[type="submit"]')!.disabled = false;
    // Une erreur s'efface dès que le champ est corrigé, pendant la saisie : rien ne bouge au moment du clic.
    this.#form.addEventListener('input', (e) => this.#revoir(e.target, false));
    this.#form.addEventListener('change', (e) => {
      this.#trier();
      this.#revoir(e.target, false);
    });
    // En quittant un champ : on signale une adresse mal formée, pas un champ laissé vide avant l'envoi.
    this.#form.addEventListener('focusout', (e) => this.#revoir(e.target, true));
    this.#form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.#soumis = true;
      const erreurs = valider(this.#reponses());
      this.#marquer(erreurs);
      if (erreurs.length || this.#form.dataset.state === 'hors-cible') return;
      ouvrirModale('formulaire');
    });
  }

  #revoir(cible: EventTarget | null, signaler: boolean) {
    const nom = (cible as HTMLInputElement).name as Champ;
    if (!nom) return;
    const erreur = valider(this.#reponses()).find(([c]) => c === nom);
    if (!erreur) this.#poser(nom, false);
    else if (signaler && (this.#soumis || erreur[1] === 'invalide')) this.#poser(nom, true);
  }

  #poser(champ: Champ, invalide: boolean) {
    const el = this.#form.elements.namedItem(champ) as HTMLElement;
    if (invalide) {
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', `f-${champ}-erreur`);
    } else {
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    }
  }

  #reponses(): Reponses {
    const f = new FormData(this.#form);
    const v = (k: Champ) => String(f.get(k) ?? '');
    return {
      activite: v('activite'),
      effectif: v('effectif'),
      sites: v('sites'),
      email: v('email'),
    };
  }

  #trier() {
    const c = classer(this.#reponses());
    this.#form.dataset.state = c === 'incomplet' ? 'initial' : c;
  }

  #marquer(erreurs: [Champ, string][]) {
    const enErreur = new Set(erreurs.map(([c]) => c));
    for (const champ of ['activite', 'effectif', 'sites', 'email'] as Champ[])
      this.#poser(champ, enErreur.has(champ));

    // Résumé en tête quand plus d'une erreur ; sinon focus direct sur le champ.
    const resume = this.#form.querySelector<HTMLElement>('[data-resume]')!;
    const liste = resume.querySelector('ul')!;
    liste.replaceChildren(
      ...erreurs.map(([c]) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#f-${c}`;
        a.textContent = this.#form.querySelector(`label[for="f-${c}"]`)?.textContent ?? c;
        li.append(a);
        return li;
      }),
    );
    resume.toggleAttribute('data-visible', erreurs.length > 1);
    if (erreurs.length > 1) resume.focus();
    else if (erreurs.length) (this.#form.elements.namedItem(erreurs[0][0]) as HTMLElement).focus();
  }
}

customElements.define('ostral-form', OstralForm);
