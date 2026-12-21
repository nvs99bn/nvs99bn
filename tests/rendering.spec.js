import { test, expect } from '@playwright/test';
test.use({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
});
test('Retina phone uses antialiasing and keeps a stable drawing buffer between apps', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Uses Chromium WebGL2 test context');
  await page.goto('/#checkout-retries');
  const canvas = page.locator('#visual.ready canvas');
  await expect(canvas).toBeVisible({ timeout: 20000 });
  const read = () =>
    canvas.evaluate((c) => {
      const gl = c.getContext('webgl2');
      return {
        width: c.width,
        ratio: c.width / c.clientWidth,
        aa: gl.getContextAttributes().antialias,
        clear:
          c.getBoundingClientRect().bottom <=
          document.querySelector('#route').getBoundingClientRect().top + 1,
      };
    });
  const first = await read();
  expect(first.aa).toBe(true);
  expect(first.ratio).toBeGreaterThanOrEqual(1.49);
  expect(first.clear).toBe(true);
  await page.locator('#step').click();
  await expect(page.locator('#trace')).toHaveText('Retail POS');
  await page.waitForTimeout(1600);
  expect(await read()).toEqual(first);
});
test('Reduced motion keeps the studio poster until interaction', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#visual.poster-loaded .studio-poster')).toBeVisible();
  await expect(page.locator('#logo img')).toHaveAttribute('src', /wordmark.svg$/);
  await expect(page.locator('#visual')).not.toHaveClass(/ready/);
});

test('A touch device can read the intro without starting WebGL', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#visual.poster-loaded .studio-poster')).toBeVisible();
  await page.waitForTimeout(3200);
  await expect(page.locator('script[src="sculpture.js"]')).toHaveCount(0);
  await page.locator('#visual canvas').dispatchEvent('pointermove');
  await expect(page.locator('script[src="sculpture.js"]')).toHaveCount(1);
});
