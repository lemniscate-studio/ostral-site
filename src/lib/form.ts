// Tri et validation du formulaire de démo (spec §6.2, copie §10 et §12). Rien n'est envoyé.
export interface Reponses {
  activite: string;
  effectif: string;
  sites: string;
  email: string;
}
export type Champ = keyof Reponses;
export type Classement = 'incomplet' | 'hors-cible' | 'grand-compte' | 'dans-cible';

const HORS_CIBLE = ['commerce', 'resto'];

/** Évalué à chaque changement : le hors cible s'affiche dès qu'il est certain. */
export function classer(r: Partial<Reponses>): Classement {
  if (HORS_CIBLE.includes(r.activite ?? '') || r.effectif === 'lt10') return 'hors-cible';
  if (!r.activite || !r.effectif || !r.sites) return 'incomplet';
  return r.sites === 'gt5' || r.effectif === 'gt250' ? 'grand-compte' : 'dans-cible';
}

// ponytail: même contrôle que type="email" côté navigateur, sans dépendance.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Champs en erreur, dans l'ordre du formulaire : 'manquant' ou 'invalide'. */
export function valider(r: Reponses): [Champ, 'manquant' | 'invalide'][] {
  const erreurs: [Champ, 'manquant' | 'invalide'][] = [];
  for (const champ of ['activite', 'effectif', 'sites', 'email'] as const) {
    const v = r[champ].trim();
    if (!v) erreurs.push([champ, 'manquant']);
    else if (champ === 'email' && !EMAIL.test(v)) erreurs.push([champ, 'invalide']);
  }
  return erreurs;
}
