import { test, expect } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });
test('a copied step restores the right point in the project', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (url) => (window.shared = url) },
    }),
  );
  await page.goto('/#manufacturing/3');
  await page.locator('#share').click();
  expect(await page.evaluate(() => window.shared)).toMatch(/#manufacturing\/3$/);
});
test('quick view opens the associated project in both languages', async ({ page }) => {
  await page.goto('/overview#manufacturing');
  await expect(page.locator('#read')).toHaveAttribute('href', 'manufacturing');
  await page.locator('#layers button').last().click();
  await expect(page.locator('#explore')).toHaveAttribute('href', './#manufacturing/3');
  await page.locator('#language').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await page.locator('#filters button').filter({ hasText: 'AWS' }).click();
  await expect(page.locator('#read')).toHaveAttribute('href', 'eventbridge-billing');
  await page.locator('#read').click();
  await expect(page.locator('.decision p')).toHaveCount(3);
});
test('offline notes and quick view load after installation', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium');
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.goto('/overview#internal-chat');
  await expect(page.locator('#read')).toHaveAttribute('href', 'internal-chat');
  await page.locator('#read').click();
  await expect(page.locator('.decision p')).toHaveCount(3);
});
