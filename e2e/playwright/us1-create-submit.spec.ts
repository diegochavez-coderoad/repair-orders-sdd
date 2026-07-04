import { test, expect } from '@playwright/test';

test('us1 create/submit page loads', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('OctoCAT Purchase Orders')).toBeVisible();
});
