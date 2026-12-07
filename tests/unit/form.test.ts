import { describe, expect, it } from 'vitest';
import { classer, valider } from '../../src/lib/form';

const activites = [
  'conserverie',
  'charcuterie',
  'laiterie',
  'biscuiterie',
  'autre',
  'commerce',
  'resto',
];
const effectifs = ['lt10', '10-49', '50-250', 'gt250'];
const sites = ['1', '2-5', 'gt5'];

describe('classer', () => {
  // Table complète des combinaisons (spec §10.1).
  for (const activite of activites)
    for (const effectif of effectifs)
      for (const s of sites) {
        const attendu =
          ['commerce', 'resto'].includes(activite) || effectif === 'lt10'
            ? 'hors-cible'
            : s === 'gt5' || effectif === 'gt250'
              ? 'grand-compte'
              : 'dans-cible';
        it(`${activite} / ${effectif} / ${s} → ${attendu}`, () =>
          expect(classer({ activite, effectif, sites: s })).toBe(attendu));
      }

  it('annonce le hors cible avant que tout soit rempli', () => {
    expect(classer({ activite: 'resto' })).toBe('hors-cible');
    expect(classer({ effectif: 'lt10' })).toBe('hors-cible');
    expect(classer({ activite: 'laiterie' })).toBe('incomplet');
  });
});

describe('valider', () => {
  it('signale chaque champ oublié, dans l’ordre', () => {
    expect(valider({ activite: '', effectif: '', sites: '', email: '' })).toEqual([
      ['activite', 'manquant'],
      ['effectif', 'manquant'],
      ['sites', 'manquant'],
      ['email', 'manquant'],
    ]);
  });

  it('refuse un email mal formé', () => {
    const r = { activite: 'laiterie', effectif: '10-49', sites: '1' };
    expect(valider({ ...r, email: 'prenom@entreprise' })).toEqual([['email', 'invalide']]);
    expect(valider({ ...r, email: ' prenom@entreprise.fr ' })).toEqual([]);
  });
});
