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
  for (const year of [0, 1, 2]) {
    await expect(page.locator('#copy [data-year][aria-pressed=true]')).toHaveAttribute(
      'data-year',
      String(year),
    );
    await wheel('#copy', 80);
  }
  for (const step of [1, 2, 3]) {
    await expect(page).toHaveURL(/#team$/);
    await expect(meter).toHaveAttribute('aria-valuenow', String(step));
    await wheel('#copy', 80);
  }
  await expect(page).toHaveURL(/#ask$/);
  await wheel('#copy', 80);
  await expect(page).toHaveURL(/#contact$/);
  await wheel('#copy', 80);
  await expect(page).toHaveURL(/#contact$/);
  await wheel('#copy', -80);
  await expect(page).toHaveURL(/#ask$/);
  for (const step of [3, 2, 1]) {
    await wheel('#copy', -80);
    await expect(page).toHaveURL(/#team$/);
    await expect(meter).toHaveAttribute('aria-valuenow', String(step));
  }
  for (const year of [2, 1, 0]) {
    await wheel('#copy', -80);
    await expect(page.locator('#copy [data-year][aria-pressed=true]')).toHaveAttribute(
      'data-year',
      String(year),
    );
  }
  await wheel('#copy', -80);
  await expect(page).toHaveURL(/#internal-chat$/);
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

  const result = page.locator('#lab output');
  await page.goto('/#demo-retail-manager');
  await expect(result).toContainText('1,200,000');
  await page.locator('[name=basis]').selectOption('Before returns');
  await expect(result).toContainText('1,820,000');
  await page.keyboard.press('Escape');
  await page.locator('#step').click();
  await page.goto('/#demo-shop-lite');
  await page.locator('[value=issue]').click();
  await expect(result).toContainText('Receipt blocked');
  await page.locator('[name=bank]').selectOption('Confirmed');
  await page.locator('[value=issue]').click();
  await expect(result).toContainText('Receipt #42 issued');
  await page.keyboard.press('Escape');
  await page.locator('#step').click();
  await page.goto('/#demo-employee-app');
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

test('Experience preview enters Team before Ask and reverses every step', async ({ page }) => {
  await page.goto('/#experience');
  for (const [id, step] of [
    [6, 0],
    [6, 1],
    [6, 2],
    [12, 0],
    [12, 1],
    [12, 2],
  ]) {
    await expect
      .poll(() => page.evaluate(() => [window.currentStage.id, window.currentStage.step]))
      .toEqual([id, step]);
    await page.keyboard.press('ArrowDown');
  }
  await expect(page).toHaveURL(/#ask$/);
  for (const [id, step] of [
    [12, 2],
    [12, 1],
    [12, 0],
    [6, 2],
    [6, 1],
    [6, 0],
    [11, 2],
  ]) {
    await page.keyboard.press('ArrowUp');
    await expect
      .poll(() => page.evaluate(() => [window.currentStage.id, window.currentStage.step]))
      .toEqual([id, step]);
  }
  await page.locator('nav [data-go="2"]').click();
  for (const year of [0, 1, 2]) {
    await expect(page.locator('#copy [aria-pressed=true]')).toHaveAttribute(
      'data-year',
      String(year),
    );
    await page.locator('#step').click();
  }
  await expect(page).toHaveURL(/#team$/);
});
