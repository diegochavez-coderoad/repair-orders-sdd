import { test, expect } from '@playwright/test';

test('us2 approval section visible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Approval Queue')).toBeVisible();
});
