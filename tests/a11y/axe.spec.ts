import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// A11Y-01 : 0 violation, dans les deux thèmes. Ajouter chaque route ici à sa création.
const routes = [
  '/',
  '/salon/',
  '/projet-etude/',
  '/confidentialite/',
  '/mentions-legales/',
  '/404/',
];

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`thème ${colorScheme}`, () => {
    // Mouvement réduit : la page est d'emblée dans son état final (motion.ts n'anime rien),
    // le contraste se juge sur le texte posé, sans attendre fondus ni brassages
    // (leur fin n'est pas observable de façon fiable dans WebKit).
    test.use({ colorScheme, reducedMotion: 'reduce' });
    for (const route of routes) {
      test(`axe ${route}`, async ({ page }) => {
        test.setTimeout(60_000); // page longue : analyse axe complète
        await page.goto(route);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(violations).toEqual([]);
      });
    }
  });
}
