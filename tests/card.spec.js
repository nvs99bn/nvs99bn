import { test, expect } from '@playwright/test';

test('A mobile contact card shares its own URL and offers a downloadable vCard', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: async (data) => {
        window.sharedCard = data.url;
      },
    });
  });
  await page.setViewportSize({ width: 320, height: 680 });
  await page.route('https://vsean-card-assets.nvs99bn.workers.dev/**', (route) =>
    route.fulfill({ path: 'assets/dawn/app-192.png' }),
  );
  await page.goto('/card');
  await expect(page.locator('h1')).toContainText('Văn Sơn');
  await page.locator('#language').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await page.locator('.qr').click();
  await expect(page.locator('dialog[open] a')).toHaveAttribute('href', 'https://vsean.dev/card');
  await page.keyboard.press('Escape');
  await page.locator('#share').click();
  await page.locator('#link').click();
  await expect.poll(() => page.evaluate(() => window.sharedCard)).toBe('https://vsean.dev/card');
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('.save').click()]);
  expect(file.suggestedFilename()).toBe('VSean.vcf');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
