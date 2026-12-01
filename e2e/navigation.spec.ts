import { expect, test } from '@playwright/test';

test('main navigation opens every section', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /today/i })).toBeVisible();

  for (const name of ['Vacancies', 'Applications', 'Sheet', 'Analytics', 'Agents', 'Settings']) {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click();
    await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  }
});

test('a CV opens in the reader from the vacancy row', async ({ page }) => {
  await page.goto('/vacancies');
  const row = page.getByRole('listitem').filter({ hasText: 'Northwind' }).first();
  await row.getByRole('button', { name: 'Docs' }).click();
  await page.getByRole('button', { name: 'Read CV' }).click();

  const reader = page.getByRole('dialog', { name: 'Sample_CV_Northwind' });
  await expect(reader.getByRole('heading', { name: 'PROFESSIONAL SUMMARY' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(reader).toBeHidden();
});
