import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// A11Y-01 : 0 violation, dans les deux thèmes. Ajouter chaque route ici à sa création.
const routes = ['/', '/salon/', '/projet-etude/'];

/** Parcourt la page pour déclencher les apparitions, puis attend leur état final :
 *  le contraste se juge sur le texte posé, pas au milieu d'un fondu ou d'un brassage de chiffres. */
async function stabiliser(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await page.waitForFunction(
    () =>
      !document.querySelector('[data-reveal="attente"]') &&
      document.getAnimations().every((a) => !(a instanceof CSSTransition)) &&
      [...document.querySelectorAll('[data-brassage]')].every(
        (el) =>
          !el.querySelector('[aria-hidden]') ||
          el.querySelector('[aria-hidden]')?.textContent ===
            el.querySelector('.visually-hidden')?.textContent,
      ),
  );
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`thème ${colorScheme}`, () => {
    test.use({ colorScheme });
    for (const route of routes) {
      test(`axe ${route}`, async ({ page }) => {
        await page.goto(route);
        await stabiliser(page);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(violations).toEqual([]);
      });
    }
  });
}
