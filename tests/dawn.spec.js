import { test, expect } from '@playwright/test';
test('Dawn sections, theme, guide and contact', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Văn');
  await page.locator('#theme').click();
  const picked = await page.locator('#frame').getAttribute('data-theme');
  await page.reload();
  await expect(page.locator('#frame')).toHaveAttribute('data-theme', picked);
  await page.keyboard.press('ArrowRight');
  await page.locator('#copy [data-project="2"]').click();
  await expect(page.locator('#copy')).toContainText('Vietnamese');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#copy')).toContainText('manufacturing and HR');
  await page.locator('#copy [data-year="3"]').click();
  await expect(page.locator('#copy')).toContainText('May 2023');
  await page.keyboard.press('ArrowRight');
  await page.locator('#copy form input').fill('checkout retries');
  await page.locator('#copy form input').press('Enter');
  await expect(page.locator('#answer')).toContainText('Flutter');
  await page.locator('#next').click();
  await expect(page.locator('#copy a').first()).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/s%C6%A1n-nguy%E1%BB%85n-27a12a283/',
  );
  expect(errors).toEqual([]);
});
test('legacy links and phone layout', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/');
  await page.locator('#menu').click();
  await page.locator('nav [data-go="2"]').click();
  await expect(page.locator('#copy')).toContainText('OneXAPIs');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.goto('/#adventure');
  await page.reload();
  await expect(page).toHaveURL(/voyage\.html#adventure/);
});
test('sync demo, CV and no page footer', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('footer')).toHaveCount(0);
  await expect(page.getByText('CV (PDF)', { exact: false })).toHaveAttribute(
    'href',
    'VSean-CV.pdf',
  );
  await page.locator('#copy [data-project="1"]').click();
  await expect(page.locator('#copy')).toContainText('products, images, prices, customers');
  await page.locator('#step').click();
  await expect(page.locator('#trace')).toContainText('image unsupported');
  await page.locator('#step').click();
  await expect(page.locator('#trace')).toContainText('ERP');
});
test('profile and notes work without scripts', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Văn Sơn');
  const links = await page
    .locator('#profile-details li a')
    .evaluateAll((nodes) => nodes.map((n) => n.href));
  expect(links).toHaveLength(8);
  for (const href of links) {
    const result = await page.goto(href);
    expect(result.ok()).toBe(true);
    await expect(page.locator('article h1')).toBeVisible();
    const schema = JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent(),
    );
    expect(schema.author.name).toBe('Văn Sơn');
    expect(schema.url).toBe(await page.locator('link[rel=canonical]').getAttribute('href'));
  }
  await page.close();
});
test('transition does not introduce a nested scrollbar', async ({ page }) => {
  await page.goto('/');
  for (const [width, height] of [
    [1280, 720],
    [375, 667],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowRight');
    const sizes = await page.locator('#copy').evaluate((c) => {
      c.querySelectorAll('*').forEach((el) =>
        el.getAnimations().forEach((a) => {
          a.pause();
          a.currentTime = 0;
        }),
      );
      return [c.scrollWidth - c.clientWidth, c.scrollHeight - c.clientHeight];
    });
    expect(sizes).toEqual([0, 0]);
  }
});
test('studio routes a sample product and follows selected experience', async ({ page }) => {
  await page.goto('/');
  await page.locator('#step').click();
  await expect(page.locator('#copy')).toContainText('Manufacturing');
  await expect(page.locator('#trace')).toContainText('P07');
  await page.locator('#copy [data-project="1"]').click();
  await expect(page.locator('#copy')).toContainText('Platform integrations');
  await page.getByRole('button', { name: 'Switch sync destination to Catalog' }).click();
  await expect(page.locator('#trace')).toHaveText('Map SKU, price and image');
  await page.locator('#step').click();
  await expect(page.locator('#trace')).toContainText('all 3 fields saved');
  await page.locator('#target').click();
  await expect(page.locator('#trace')).toContainText('ERP');
  await page.keyboard.press('ArrowRight');
  await page.locator('#copy [data-year="2"]').click();
  await expect(page.locator('#trace')).toContainText('2026');
  await expect(page.locator('#target')).toBeHidden();
});

test('Icons follow theme, menu and playback state without duplicate labels', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/#ask');
  await expect(page.locator('#theme .glyph-sun')).toBeVisible();
  await page.locator('#theme').click();
  await expect(page.locator('#theme .glyph-moon')).toBeVisible();
  await page.locator('#theme').click();
  await expect(page.locator('#theme .glyph-dusk')).toBeVisible();
  await expect(page.locator('#copy [data-message] .glyph')).toHaveCount(1);
  await expect(page.locator('button[aria-label="Ask question"] .glyph-search')).toBeVisible();
  await expect(page.locator('#pause')).toHaveAccessibleName('Play animation');
  await page.locator('#pause').click();
  await expect(page.locator('#pause .glyph-pause')).toBeVisible();
  await expect(page.locator('#pause')).toHaveAccessibleName('Pause animation');
  await page.locator('#menu').click();
  await expect(page.locator('#menu .glyph-close')).toBeVisible();
  await expect(page.locator('#menu .glyph-menu')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu .glyph-menu')).toBeVisible();
  expect(
    await page
      .locator('.glyph:visible')
      .evaluateAll((nodes) =>
        nodes.every(
          (el) =>
            getComputedStyle(el).maskImage.startsWith('url(') &&
            el.getAttribute('aria-hidden') === 'true',
        ),
      ),
  ).toBe(true);
});
