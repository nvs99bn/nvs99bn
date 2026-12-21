import { test, expect } from '@playwright/test';

test.use({ reducedMotion: 'reduce', hasTouch: true, isMobile: true, colorScheme: 'dark' });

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
