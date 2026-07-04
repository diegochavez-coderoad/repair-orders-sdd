import { test, expect } from '@playwright/test';

test('us3 detail section visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Purchase Order Detail')).toBeVisible();
});
