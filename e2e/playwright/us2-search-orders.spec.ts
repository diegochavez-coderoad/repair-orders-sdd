import { test, expect } from '@playwright/test';

test('us2 dashboard search orders', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Search purchase orders')).toBeVisible();
  await page.getByRole('button', { name: 'Create Purchase Order' }).click();
  await page.getByPlaceholder('Product ID').fill('prod-search-1');
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText('supplier-1')).toBeVisible();

  await page.getByLabel('Search purchase orders').fill('supplier-1');
  await expect(page.getByText('supplier-1')).toBeVisible();
});