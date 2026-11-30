import { expect, test } from '@playwright/test';

test('main navigation opens every section', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /today/i })).toBeVisible();

  for (const name of ['Vacancies', 'Applications', 'Analytics', 'Agents', 'Settings']) {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  }
});
