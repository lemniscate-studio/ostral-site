import { describe, expect, it } from 'vitest';
import { etape, suivant, type Stage } from '../../src/lib/demo-machine';

describe('demo-machine', () => {
  it('suit le scénario complet', () => {
    let s: Stage = 'saisie';
    s = suivant(s, 'retracer');
    expect(s).toBe('ouverture');
    s = suivant(s, 'lancer');
    expect(s).toBe('recherche');
    s = suivant(s, 'trouve');
    expect(s).toBe('resultat');
    s = suivant(s, 'rappeler');
    expect(s).toBe('dossier');
    s = suivant(s, 'terminer');
    expect(s).toBe('fin');
    expect(suivant(s, 'recommencer')).toBe('ouverture');
  });

  it('saute la recherche en mouvement réduit', () => {
    expect(suivant('ouverture', 'lancer', true)).toBe('resultat');
  });

  it('ignore les actions hors contexte', () => {
    expect(suivant('saisie', 'lancer')).toBe('saisie');
    expect(suivant('resultat', 'trouve')).toBe('resultat');
    expect(suivant('ouverture', 'terminer')).toBe('ouverture');
  });

  it('la navigation par étapes marche depuis tout état', () => {
    for (const s of ['saisie', 'recherche', 'fin'] as Stage[]) {
      expect(suivant(s, 'saisir')).toBe('saisie');
      expect(suivant(s, 'rappeler')).toBe('dossier');
    }
  });

  it.each([
    ['saisie', 1],
    ['ouverture', 2],
    ['recherche', 2],
    ['resultat', 2],
    ['dossier', 3],
    ['fin', 3],
  ] as const)('%s est à l’étape %i', (s, n) => expect(etape(s)).toBe(n));
});
