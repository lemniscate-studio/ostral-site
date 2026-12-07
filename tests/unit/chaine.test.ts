import { expect, it } from 'vitest';
import { centres, liens, livraisonsDepuis } from '../../src/lib/chaine';

const demo = { largeur: 680, colonne: 200, carte: 56, ecart: 8 };

it('reproduit la géométrie de la maquette de la démo', () => {
  expect(centres(4, 4, demo)).toEqual([28, 92, 156, 220]);
  expect(centres(3, 4, demo)).toEqual([60, 124, 188]);
  expect(centres(1, 4, demo)).toEqual([124]);
  const { hauteur, traces } = liens(4, 3, [[0, 0]], demo);
  expect(hauteur).toBe(248);
  expect(traces[0]).toBe('M200 124 C220 124 220 28 240 28');
  expect(traces[4]).toBe('M440 28 C460 28 460 60 480 60');
});

it('déduit les livraisons du tableau du dossier', () => {
  const lots = ['A', 'B', 'C'];
  expect(livraisonsDepuis(lots, [{ lots: 'A, C' }, { lots: 'B' }])).toEqual([
    [0, 0],
    [2, 0],
    [1, 1],
  ]);
});
