import { expect, test } from '@playwright/test';

test('la page d’accueil répond, en français, avec un seul h1', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Traçabilité et rappel de lots agroalimentaire | Ostral');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('h1')).toHaveCount(1);
});
