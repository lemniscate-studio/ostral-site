// Contrastes WCAG recalculés depuis tokens.css (spec §8.1, §9, §10.1).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');

/** Déclarations `--color-*` du premier bloc dont le sélecteur commence par `selector`. */
function block(selector: string): Record<string, string> {
  const start = css.indexOf(selector);
  if (start < 0) throw new Error(`bloc introuvable : ${selector}`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  return Object.fromEntries(
    [...body.matchAll(/--(color-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]),
  );
}

const palette = block(':root {');
const themes = {
  clair: block(":root,\n[data-theme='clair']"),
  sombre: block("[data-theme='sombre']"),
};

function hex(theme: Record<string, string>, name: string): string {
  const v = theme[name] ?? palette[name];
  const ref = v?.match(/^var\(--([\w-]+)\)$/);
  if (ref) return hex(theme, ref[1]);
  if (!v?.startsWith('#')) throw new Error(`couleur inconnue : ${name} = ${v}`);
  return v.length === 4 ? `#${[...v.slice(1)].map((c) => c + c).join('')}` : v;
}

function luminance(color: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(color.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const textes = [
  'color-texte',
  'color-texte-doux',
  'color-texte-appui',
  'color-accent-texte',
  'color-alerte',
];
const fonds = ['color-fond', 'color-surface'];
const pairs: [string, string, number][] = [
  ...textes.flatMap((t) => fonds.map((f): [string, string, number] => [t, f, 4.5])),
  ['color-sur-inverse', 'color-inverse', 4.5],
  ['color-sur-accent', 'color-accent-texte', 4.5],
  ['color-alerte', 'color-alerte-fond', 4.5],
  ...fonds.map((f): [string, string, number] => ['color-bordure', f, 3]),
];

describe.each(Object.entries(themes))('thème %s', (_, theme) => {
  it.each(pairs)('%s sur %s ≥ %s:1', (fg, bg, min) => {
    expect(ratio(hex(theme, fg), hex(theme, bg))).toBeGreaterThanOrEqual(min);
  });
});

it('le sombre système et [data-theme="sombre"] sont identiques', () => {
  expect(block(":root:not([data-theme='clair'])")).toEqual(themes.sombre);
});
