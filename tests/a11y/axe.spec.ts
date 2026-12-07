import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

// A11Y-01 : 0 violation, dans les deux thèmes. Ajouter chaque route ici à sa création.
const routes = ['/', '/salon/', '/projet-etude/'];

/** Parcourt la page pour déclencher les apparitions, puis attend leur état final :
 *  le contraste se juge sur le texte posé, pas au milieu d'un fondu ou d'un brassage de chiffres. */
async function stabiliser(page: Page) {
  await page.evaluate(async () => {
    const enAttente = document.querySelectorAll('[data-reveal="attente"], [data-brassage]');
    for (const el of enAttente) {
      el.scrollIntoView({ block: 'center' });
      await new Promise((r) => setTimeout(r, 100));
    }
  });
  // On n'attend que ce qui compte pour le contraste (et non toutes les transitions de la page,
  // dont WebKit peut garder certaines actives) : éléments révélés opaques, chiffres posés.
  await page.waitForFunction(
    () =>
      !document.querySelector('[data-reveal="attente"]') &&
      [...document.querySelectorAll('[data-reveal] > *')].every(
        (el) => getComputedStyle(el).opacity === '1',
      ) &&
      [...document.querySelectorAll('[data-brassage]')].every(
        (el) =>
          !el.querySelector('[aria-hidden]') ||
          el.querySelector('[aria-hidden]')?.textContent ===
            el.querySelector('.visually-hidden')?.textContent,
      ),
    null,
    { timeout: 15_000 },
  );
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`thème ${colorScheme}`, () => {
    test.use({ colorScheme });
    for (const route of routes) {
      test(`axe ${route}`, async ({ page }) => {
        test.setTimeout(60_000); // page longue : parcours + analyse axe complète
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
