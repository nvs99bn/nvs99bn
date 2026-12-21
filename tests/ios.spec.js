import { test, expect } from '@playwright/test';

test.use({ reducedMotion: 'reduce', hasTouch: true, isMobile: true, colorScheme: 'dark' });

test('Mobile edge colors stay in sync during rapid theme changes with motion enabled', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/#manufacturing');
  const mismatches = await page.evaluate(async () => {
    const layers = ['html', 'body', '#frame', '.viewport-edge.top', '.viewport-edge.bottom'];
    const failures = [];
    for (let tap = 0; tap < 3; tap++) {
      document.querySelector('#theme').click();
      const target = document.querySelector('meta[name=theme-color]').content;
      const expected =
        'rgb(' +
        target
          .slice(1)
          .match(/../g)
          .map((hex) => parseInt(hex, 16))
          .join(', ') +
        ')';
      for (let frame = 0; frame < 6; frame++) {
        await new Promise(requestAnimationFrame);
        for (const selector of layers) {
          const actual = getComputedStyle(document.querySelector(selector)).backgroundColor;
          if (actual !== expected) failures.push({ tap, frame, selector, actual, expected });
        }
      }
    }
    return failures;
  });
  expect(mismatches).toEqual([]);
  await checkEdgePixels(page);
});

// Inspect the actual first and last rows of the rendered page, not only CSS values.
async function checkEdgePixels(page) {
  const png = await page.screenshot({ scale: 'css' });
  const colors = await page.evaluate(async (encoded) => {
    const img = new Image();
    img.src = 'data:image/png;base64,' + encoded;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    const style = getComputedStyle(document.documentElement);
    const inset = (name) => parseInt(style.getPropertyValue('--safe-' + name), 10) || 1;
    const top = inset('top'),
      bottom = inset('bottom');
    canvas.height = top + bottom;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, img.width, top, 0, 0, img.width, top);
    ctx.drawImage(img, 0, img.height - bottom, img.width, bottom, 0, top, img.width, bottom);
    const pixels = ctx.getImageData(8, 0, img.width - 16, canvas.height).data;
    const expected = document.querySelector('meta[name=theme-color]').content;
    const rgb = expected
      .slice(1)
      .match(/../g)
      .map((hex) => parseInt(hex, 16));
    return pixels.every((n, i) => (i % 4 === 3 ? n === 255 : Math.abs(n - rgb[i % 4]) <= 1));
  }, png.toString('base64'));
  expect(colors).toBe(true);
}

test('Both edges follow the theme after resizing and opening a note', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/#manufacturing');
  await checkEdgePixels(page);
  await page.locator('#theme').click();
  await page.setViewportSize({ width: 393, height: 664 });
  await checkEdgePixels(page);
  await page.locator('#theme').click();
  await page.setViewportSize({ width: 852, height: 393 });
  await checkEdgePixels(page);
  await page.goto('/manufacturing');
  await page.evaluate(() => window.scrollTo(0, 400));
  await checkEdgePixels(page);
});

test('Phone background reaches the edges while controls stay inside the safe area', async ({
  page,
}) => {
  await page.goto('/#manufacturing');
  for (const [width, height, top, side, bottom] of [
    [393, 852, 59, 0, 34],
    [852, 393, 0, 59, 21],
    [375, 635, 44, 0, 34],
    [390, 664, 0, 0, 0],
  ]) {
    await page.setViewportSize({ width, height });
    // Desktop engines report zero for the physical sensor and home indicator.
    await page.addStyleTag({
      content: `:root {--safe-top:${top}px;--safe-bottom:${bottom}px;--safe-left:${side}px;--safe-right:${side}px;}`,
    });
    for (const hash of ['home', 'manufacturing', 'team', 'ask']) {
      await page.goto('/#' + hash);
      await expect(page.locator('#copy')).toBeVisible();
      const result = await page.evaluate(
        ({ top, side, bottom }) => {
          const box = (q) => document.querySelector(q).getBoundingClientRect();
          const root = getComputedStyle(document.documentElement);
          const frame = box('#frame');
          const outside = ['header', '#copy', '#route', 'header .flex'].filter((q) => {
            const r = box(q);
            return (
              r.top < top - 1 ||
              r.left < side - 1 ||
              r.right > innerWidth - side + 1 ||
              r.bottom > innerHeight - bottom + 1
            );
          });
          return {
            outside,
            full: frame.width === innerWidth && frame.height === innerHeight,
            color:
              root.backgroundColor ===
              getComputedStyle(document.querySelector('#frame')).backgroundColor,
            chrome:
              document.querySelector('meta[name=theme-color]').content ===
              root.getPropertyValue('--tone').trim(),
          };
        },
        { top, side, bottom },
      );
      expect(result, hash + ' ' + width).toEqual({
        outside: [],
        full: true,
        color: true,
        chrome: true,
      });
    }
    await page.locator('#copy [data-message]').click();
    const dialog = await page.locator('#message').boundingBox();
    expect(dialog.y).toBeGreaterThanOrEqual(top);
    expect(dialog.y + dialog.height).toBeLessThanOrEqual(height - bottom + 1);
    await page.keyboard.press('Escape');
    await page.locator('#theme').click();
  }
});

test('every article and quick view preserve theme at both edges', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#team');
  const pages = await page.evaluate(async () => [
    'overview',
    'engineering',
    'engineering-vi',
    'blog',
    'blog-vi',
    'projects',
    'project-daily-run-vi',
    'retry-receipt',
    'trace-a-repair-vi',
    'overnight-ticket',
    'mcp-payroll',
    'mcp-payroll-vi',
    ...(await (await fetch('work.json')).json()).map((x) => x.slug),
  ]);
  for (const name of pages) {
    await page.goto('/' + name);
    await page.addStyleTag({ content: ':root{--safe-top:59px;--safe-bottom:34px}' });
    for (const theme of ['dark', 'color', 'light']) {
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('header img')).toHaveAttribute(
        'src',
        new RegExp((theme === 'dark' ? 'dark' : 'light') + '-wordmark'),
      );
      await page.evaluate(() => scrollTo(0, 0));
      await checkEdgePixels(page);
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
      await checkEdgePixels(page);
      await page.locator('#theme').click();
    }
  }
  await page.locator('#theme').click();
  await page.goBack();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'color');
});

test('Experience keeps the scroll position and refreshes both fixed edges on a dark phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 430, height: 775 });
  await page.goto('/#experience');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.waitForTimeout(400);
  const position = await page.evaluate(() => {
    window.oldEdges = [...document.querySelectorAll('.viewport-edge')];
    return scrollY;
  });
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'color');
  await page.waitForFunction(() => window.oldEdges.every((edge) => !edge.isConnected));
  await expect(page).toHaveURL(/#experience$/);
  expect(await page.evaluate(() => scrollY)).toBe(position);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#ffcfab');
  await checkEdgePixels(page);
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })),
  );
  await checkEdgePixels(page);
});

test('Touch navigation tip appears once and theme changes keep the search icon stable', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#swipe-tip')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('#swipe-tip [lang=en]')).toBeVisible();
  await page.locator('#theme').tap();
  await expect(page.locator('#swipe-tip')).toHaveCount(0);
  await expect(page.locator('link[rel=icon]')).toHaveAttribute('href', 'assets/dawn/app-192.png');
  await page.reload();
  await page.waitForTimeout(1300);
  await expect(page.locator('#swipe-tip')).toHaveCount(0);
});
