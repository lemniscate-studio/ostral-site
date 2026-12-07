// Machine à états de la démo jouable (spec §6.1). Pure : le rendu bascule data-stage sur des écrans prérendus.
export type Stage = 'saisie' | 'ouverture' | 'recherche' | 'resultat' | 'dossier' | 'fin';
export type Action =
  | 'saisir' // navigation par étapes
  | 'retracer'
  | 'rappeler'
  | 'lancer' // « Retracer le lot F-112-0318 »
  | 'trouve' // fin de la minuterie de recherche
  | 'terminer'
  | 'recommencer';

const partout: Partial<Record<Action, Stage>> = {
  saisir: 'saisie',
  retracer: 'ouverture',
  rappeler: 'dossier',
};

const local: Record<Stage, Partial<Record<Action, Stage>>> = {
  saisie: {},
  ouverture: { lancer: 'recherche' },
  recherche: { trouve: 'resultat' },
  resultat: {},
  dossier: { terminer: 'fin' },
  fin: { recommencer: 'ouverture' },
};

/** Durée de la recherche simulée, supprimée en mouvement réduit. */
export const DUREE_RECHERCHE = 900;

export function suivant(stage: Stage, action: Action, mouvementReduit = false): Stage {
  const cible = local[stage][action] ?? partout[action] ?? stage;
  return cible === 'recherche' && mouvementReduit ? 'resultat' : cible;
}

export function etape(stage: Stage): 1 | 2 | 3 {
  if (stage === 'saisie') return 1;
  return stage === 'dossier' || stage === 'fin' ? 3 : 2;
}
