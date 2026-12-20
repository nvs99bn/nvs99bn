import { test, expect } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });
test('Wheel follows steps and project chronology in both directions and ignores momentum', async ({
  page,
}) => {
  await page.goto('/#checkout-retries');
  const meter = page.locator('#scene-progress');
  const wheel = async (selector, deltaY) => {
    await page.waitForTimeout(260);
    await page.locator(selector).evaluate((el, y) => {
      for (const deltaY of [y, y * 0.65, y * 0.3, y * 0.2, y * 0.1])
        el.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY }));
    }, deltaY);
  };
  await wheel('canvas', 70);
  await expect(meter).toHaveAttribute('aria-valuenow', '2');
  await expect(page).toHaveURL(/#retail-pos$/);
  await wheel('#route', -80);
  await expect(meter).toHaveAttribute('aria-valuenow', '1');
  await wheel('canvas', -80);
  await expect(page).toHaveURL(/#hr-payroll$/);
  await expect(meter).toHaveAttribute('aria-valuenow', '3');
  await wheel('#copy', 80);
  await expect(page).toHaveURL(/#checkout-retries$/);
  await page.goto('/#shop-lite');
  await expect(meter).toHaveAttribute('aria-valuenow', '4');
  await wheel('canvas', 80);
  await expect(page).toHaveURL(/#mcp-permissions$/);
  await wheel('#copy', 80);
  await expect(page).toHaveURL(/#internal-chat$/);
  await wheel('#copy', 80);
  await expect(page).toHaveURL(/#experience$/);
  await wheel('#copy', 80);
  await expect(page).toHaveURL(/#ask$/);
});
test('AWS flows into Sync after the final preview, then reverses to the last AWS step', async ({
  page,
}) => {
  await page.goto('/#eventbridge-billing');
  const gesture = async (deltaY) => {
    await page.waitForTimeout(260);
    await page.locator('#visual').dispatchEvent('wheel', { deltaY });
  };
  for (let step = 2; step <= 3; step++) {
    await gesture(90);
    await expect(page.locator('#scene-progress')).toHaveAttribute('aria-valuenow', String(step));
    await expect(page).toHaveURL(/#eventbridge-billing$/);
  }
  await gesture(90);
  await expect(page).toHaveURL(/#platform-sync$/);
  await gesture(-90);
  await expect(page).toHaveURL(/#eventbridge-billing$/);
  await expect(page.locator('#scene-progress')).toHaveAttribute('aria-valuenow', '3');
});
test('Mobile previews open a matching decision and never submit real data', async ({ page }) => {
  await page.goto('/#retail-manager');
  const open = page.locator('#copy [data-lab]');
  const result = page.locator('#lab output');
  await open.click();
  await expect(result).toContainText('1,200,000');
  await page.locator('[name=basis]').selectOption('Before returns');
  await expect(result).toContainText('1,820,000');
  await page.keyboard.press('Escape');
  await page.locator('#step').click();
  await open.click();
  await page.locator('[value=issue]').click();
  await expect(result).toContainText('Receipt blocked');
  await page.locator('[name=bank]').selectOption('Confirmed');
  await page.locator('[value=issue]').click();
  await expect(result).toContainText('Receipt #42 issued');
  await page.keyboard.press('Escape');
  await page.locator('#step').click();
  await open.click();
  await page.locator('[name=cover]').selectOption('An');
  await page.locator('[value=ask]').click();
  await page.locator('[value=submit]').click();
  await expect(result).toContainText('Blocked');
  await page.locator('[name=cover]').selectOption('Lan');
  await page.locator('[value=ask]').click();
  await page.locator('[value=submit]').click();
  await expect(result).toContainText('Pending approval');
  await expect(page.locator('#lab-product')).toHaveAttribute('href', /apps.apple.com/);
});
