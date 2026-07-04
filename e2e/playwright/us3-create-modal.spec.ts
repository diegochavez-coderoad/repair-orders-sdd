import { test, expect } from '@playwright/test';

test('us3 create modal opens and closes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Create Purchase Order' }).click();
  await expect(page.getByRole('dialog', { name: 'Create Purchase Order' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog', { name: 'Create Purchase Order' })).toHaveCount(0);
});