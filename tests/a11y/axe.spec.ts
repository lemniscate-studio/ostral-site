import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// A11Y-01 : 0 violation, dans les deux thèmes. Ajouter chaque route ici à sa création.
const routes = ['/', '/salon/', '/projet-etude/'];

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`thème ${colorScheme}`, () => {
    test.use({ colorScheme });
    for (const route of routes) {
      test(`axe ${route}`, async ({ page }) => {
        await page.goto(route);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(violations).toEqual([]);
      });
    }
  });
}
