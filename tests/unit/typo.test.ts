import { describe, expect, it } from 'vitest';
import { typo, typoHtml, typoProfonde } from '../../src/lib/typo';

const fine = ' ';
const ins = ' ';

describe('typo', () => {
  it('lie la ponctuation forte au mot qui précède', () => {
    expect(typo('Pourquoi pas ?')).toBe(`Pourquoi pas${fine}?`);
    expect(typo('Vérifiez ces champs :')).toBe(`Vérifiez ces champs${ins}:`);
    expect(typo('Enfin ! Oui ; non')).toBe(`Enfin${fine}! Oui${fine}; non`);
    expect(typo('« On savait »')).toBe(`«${ins}On savait${ins}»`);
  });

  it('lie les milliers, les pourcentages et les montants', () => {
    expect(typo('1 240 unités')).toBe(`1${fine}240 unités`);
    expect(typo('94 % et 290 €')).toBe(`94${ins}% et 290${ins}€`);
    expect(typo('en 20 minutes')).toBe('en 20 minutes');
  });

  it('laisse les URL et les heures intactes', () => {
    const url = 'https://lemniscate.studio/contact/?utm_source=ostral';
    expect(typo(url)).toBe(url);
    expect(typo('07:42')).toBe('07:42');
  });

  it('traverse objets et tableaux', () => {
    expect(typoProfonde({ a: ['Oui ?'], b: 2, c: true })).toEqual({
      a: [`Oui${fine}?`],
      b: 2,
      c: true,
    });
  });

  it('corrige le texte d’un HTML rendu sans toucher aux balises', () => {
    expect(typoHtml('<p><strong>Base</strong> : oui ?</p><a href="/?a=1">x</a>')).toBe(
      `<p><strong>Base</strong>${ins}: oui${fine}?</p><a href="/?a=1">x</a>`,
    );
  });
});
