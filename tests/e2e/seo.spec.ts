import { expect, test } from '@playwright/test';

// Fichiers et routes statiques, indépendants du navigateur : un seul projet suffit.
test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name !== 'chromium-desktop'));

test('SEO-03 : /salon/ est en noindex et absent du plan du site', async ({ page, request }) => {
  await page.goto('/salon/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);

  const index = await request.get('/sitemap-index.xml');
  expect(index.ok()).toBe(true);
  expect(await index.text()).toContain('/sitemap-0.xml');

  const plan = await (await request.get('/sitemap-0.xml')).text();
  const urls = [...plan.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
  expect(urls).toEqual(
    expect.arrayContaining(['/', '/projet-etude/', '/confidentialite/', '/mentions-legales/']),
  );
  expect(urls).not.toContain('/salon/');
  expect(urls.some((u) => u.includes('404'))).toBe(false);
});

test('les pages légales répondent depuis le pied de page', async ({ page }) => {
  for (const [lien, titre] of [
    ['Mentions légales', 'Mentions légales | Ostral'],
    ['Confidentialité', 'Confidentialité | Ostral'],
  ]) {
    await page.goto('/');
    await page.locator('footer').getByRole('link', { name: lien }).click();
    await expect(page).toHaveTitle(titre!);
    await expect(page.locator('h1')).toHaveCount(1);
  }
});

test('une adresse inconnue sert la 404, en noindex et sans canonique', async ({ page }) => {
  const reponse = await page.goto('/cette-page-n-existe-pas/');
  expect(reponse?.status()).toBe(404);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('[data-chemin]')).toHaveText('/cette-page-n-existe-pas/');
  await page.getByRole('link', { name: "Retour à l'accueil" }).click();
  await expect(page).toHaveURL('/');
});
