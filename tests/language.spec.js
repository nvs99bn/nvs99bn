import { test, expect } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });

test('Vietnamese survives navigation and keeps the step, links and demo values', async ({
  page,
}) => {
  await page.goto('/#vietnamese-search');
  await page.locator('#step').click();
  await page.locator('#language').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.locator('#trace')).toHaveText('So sánh hai thứ hạng');
  await expect(page.locator('#scene-progress')).toHaveAttribute('aria-valuenow', '2');
  await page.locator('#copy [data-lab]').click();
  await expect(page.locator('#controls input')).toHaveValue('xin tăng ca');
  await expect(page.locator('#lab output b').first()).toHaveText('Đơn xin tăng ca');
  await page.locator('#controls select').selectOption('Keywords only');
  await expect(page.locator('#lab output b').first()).toHaveText('Báo cáo tăng ca');
  await page.keyboard.press('Escape');
  await page.goto('/manufacturing.html');
  await expect(page.locator('article h1')).toHaveText('Sản xuất từ lập kế hoạch đến sửa chữa');
  await page.locator('#language').click();
  await expect(page.locator('article h1')).toHaveText('Manufacturing from planning to repair');
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('a slow renderer leaves navigation usable and a failed load clears the signature', async ({
  page,
}) => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route('**/sculpture.js', async (route) => {
    await gate;
    await route.abort();
  });
  await page.goto('/#eventbridge-billing', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.studio-loading')).toBeVisible();
  await page.locator('#language').click();
  await expect(page.locator('.studio-loading')).toContainText('Đang tải');
  await page.locator('nav [data-go="3"]').click();
  release();
  await expect(page.locator('.studio-loading')).toBeHidden();
  await page.locator('#copy [data-ask]').first().click();
  await expect(page.locator('#answer')).toContainText('iOS');
  await page.locator('#copy [data-message]').click();
  const editor = page.locator('#message textarea');
  await expect(editor).toHaveAttribute('placeholder', 'Bạn muốn trao đổi về điều gì?');
  await editor.fill('Xin chào Sơn!');
  await page.keyboard.press('Escape');
  await page.locator('#language').click();
  await page.locator('#copy [data-message]').click();
  await expect(editor).toHaveValue('Xin chào Sơn!');
});

test('vertical swipes follow the AWS preview and leave horizontal dragging alone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#eventbridge-billing');
  const swipe = (dx, dy) =>
    page.locator('canvas').evaluate(
      (canvas, [dx, dy]) => {
        const point = (x, y) =>
          new Touch({ identifier: 1, target: canvas, clientX: x, clientY: y });
        canvas.dispatchEvent(
          new TouchEvent('touchstart', { bubbles: true, touches: [point(140, 200)] }),
        );
        canvas.dispatchEvent(
          new TouchEvent('touchend', {
            bubbles: true,
            changedTouches: [point(140 + dx, 200 + dy)],
          }),
        );
      },
      [dx, dy],
    );
  await swipe(80, 0);
  await expect(page.locator('#scene-progress')).toHaveAttribute('aria-valuenow', '1');
  for (let i = 0; i < 3; i++) await swipe(0, -85);
  await expect(page).toHaveURL(/#platform-sync$/);
  await swipe(0, 85);
  await expect(page).toHaveURL(/#eventbridge-billing$/);
  await expect(page.locator('#scene-progress')).toHaveAttribute('aria-valuenow', '3');
});
