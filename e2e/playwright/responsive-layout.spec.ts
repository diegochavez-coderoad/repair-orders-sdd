import { test, expect } from '@playwright/test';

test('responsive header visible on mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByText('OctoCAT Purchase Orders')).toBeVisible();
});
