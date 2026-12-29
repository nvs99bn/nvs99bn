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

test('QR and direct links each count one card view', async ({ page }) => {
  await page.addInitScript(() => {
    window.views = [];
    window.fetch = async (url, options) => {
      if (url === '/api/events') window.views.push(JSON.parse(options.body));
      return new Response();
    };
  });
  await page.route('**/card*', async (route) => {
    if (!route.request().isNavigationRequest()) return route.continue();
    const response = await route.fetch();
    const body = (await response.text()).replace(
      '<head>',
      '<head><meta name="portfolio-services" content="events">',
    );
    await route.fulfill({ response, body });
  });
  await page.route('https://vsean-card-assets.nvs99bn.workers.dev/**', (route) => route.abort());
  for (const [path, target] of [
    ['/card?src=qr', 'card-qr'],
    ['/card', 'card'],
  ]) {
    await page.goto(path);
    expect(await page.evaluate(() => window.views)).toEqual([{ event: 'view', target }]);
  }
});

test('installed site opens a QR card and saves contacts offline', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.goto('/card?src=qr');
  await expect(page.locator('.portrait')).toBeHidden();
  await page.locator('.qr').click();
  await expect(page.locator('dialog[open] img')).toHaveJSProperty('complete', true);
  expect(
    await page.locator('dialog[open] img').evaluate((img) => img.naturalWidth),
  ).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  expect(
    await page.evaluate(async () =>
      (await (await fetch('VSean.vcf')).text()).startsWith('BEGIN:VCARD'),
    ),
  ).toBe(true);
});
