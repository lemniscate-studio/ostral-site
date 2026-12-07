import { expect, test } from '@playwright/test';

test('la page d’accueil répond, en français, avec un seul h1', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Traçabilité et rappel de lots agroalimentaire | Ostral');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('h1')).toHaveCount(1);
});

test('la démo se joue de bout en bout au clavier', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('ostral-demo');
  await demo.locator('[data-action="retracer"]').first().click();
  await expect(demo).toHaveAttribute('data-stage', 'ouverture');
  await demo.locator('[data-action="lancer"]').click();
  await expect(demo).toHaveAttribute('data-stage', 'resultat');
  const lot = demo.locator('[data-fiche-ouvrir]').first();
  await lot.click();
  await expect(demo.locator('p[data-fiche]:visible')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(lot).toBeFocused();
  await demo.locator('.demo__suite').click();
  await expect(demo).toHaveAttribute('data-stage', 'dossier');
  // « Terminer » n'apparaît qu'une fois le dossier copié (ou la copie refusée par le navigateur).
  await demo.locator('[data-action-copier]').click();
  await demo.locator('[data-action="terminer"]').click();
  await expect(demo).toHaveAttribute('data-stage', 'fin');
});

test('le formulaire trie, signale les erreurs puis ouvre la modale', async ({ page }) => {
  await page.goto('/');
  const form = page.locator('.demande__form');
  await form.locator('button[type="submit"]').click();
  await expect(form.locator('[data-resume]')).toBeFocused();
  await page.selectOption('#f-activite', 'resto');
  await expect(form).toHaveAttribute('data-state', 'hors-cible');
  await page.selectOption('#f-activite', 'conserverie');
  await page.selectOption('#f-effectif', '50-250');
  await page.selectOption('#f-sites', 'gt5');
  await expect(form).toHaveAttribute('data-state', 'grand-compte');
  await page.fill('#f-email', 'prenom@entreprise.fr');
  await form.locator('button[type="submit"]').click();
  const modale = page.locator('#projet-etude');
  await expect(modale).toBeVisible();
  await expect(modale).toHaveAttribute('data-contexte', 'formulaire');
  await page.keyboard.press('Escape');
  await expect(modale).toBeHidden();
});

test('« Se connecter » ouvre la modale, et sa page existe sans JS', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-modale="projet-etude"]:visible').first().click();
  await expect(page.locator('#projet-etude')).toHaveAttribute('data-contexte', 'lien');
  const reponse = await page.request.get('/projet-etude/');
  expect(reponse.ok()).toBe(true);
});
