import { test, expect } from '@playwright/test';
test('featured links expose the notes and keep interactive navigation', async ({ page }) => {
  await page.goto('/');
  const sync = page.locator('.featured [data-project]');
  await expect(sync).toHaveAttribute('href', 'platform-sync');
  await expect(page.locator('.featured [data-team]')).toHaveAttribute('href', 'ticket-workflow');
  const plane = page.locator('#plane');
  await expect(plane).toHaveCSS('perspective', 'none');
  await sync.click();
  await expect(page).toHaveURL(/\/#platform-sync$/);
  await expect(plane).toHaveCSS('perspective', 'none', { timeout: 15000 });
  await page.locator('#logo').click();
  await page.locator('.featured [data-team]').click();
  await expect(page).toHaveURL(/\/#team$/);
});
test('only the latest flight lands when frame callbacks stall', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    const original = window.requestAnimationFrame;
    try {
      window.requestAnimationFrame = () => 0;
      window.movePlane(1);
      window.movePlane(3);
    } finally {
      window.requestAnimationFrame = original;
    }
  });
  await expect(page.locator('#plane')).toHaveClass('flying');
  await expect(page.locator('#plane')).not.toHaveClass('flying');
  const landed = await page.evaluate(() => {
    const plane = document.querySelector('#plane');
    const position = plane.style.transform;
    window.movePlane(3, true);
    return position === plane.style.transform;
  });
  expect(landed).toBe(true);
});
test('the paper plane follows the flight path after navigation and resizing', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const distance = (fraction) =>
    page.evaluate((t) => {
      const path = document.querySelector('#flight');
      const point = path
        .getPointAtLength(t * path.getTotalLength())
        .matrixTransform(path.getScreenCTM());
      const plane = document.querySelector('#plane').getBoundingClientRect();
      return Math.hypot(point.x - plane.x, point.y - plane.y);
    }, fraction);
  await expect.poll(() => distance(0.91)).toBeLessThan(2);
  await page.locator('nav [data-go="1"]').click();
  await expect.poll(() => distance(0.22)).toBeLessThan(2);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect.poll(() => distance(0.22)).toBeLessThan(2);
});
test('Full desk can be switched off, survives reload and stays compact on mobile', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('#world-toggle').click();
  await expect(page.locator('.studio-world')).toBeHidden();
  await page.reload();
  await expect(page.locator('#world-toggle')).toHaveAttribute('aria-pressed', 'false');
  await page.locator('#world-toggle').click();
  await expect(page.locator('.studio-world')).toBeVisible();
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(page.locator('.studio-world')).toBeHidden();
});
test('project examples preserve state only inside each example', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#platform-sync');
  await expect(page.locator('canvas')).toHaveAttribute('aria-label', /Platform sync/);
  const result = page.locator('#lab output');
  const launch = async (i) => {
    const route = [
      'retail-pos',
      'platform-sync',
      'vietnamese-search',
      'aws-storage',
      'mcp-permissions',
    ][i];
    await page.goto('/#demo-' + route);
    await expect(page.locator('#lab')).toBeVisible();
  };
  await launch(0);
  await page.locator('[value="retry"]').click();
  await expect(result).toContainText('Payments recorded1');
  await page.locator('[value="new"]').click();
  await expect(result).toContainText('Payments recorded2');
  await page.locator('#restart').click();
  await expect(result).toContainText('Payments recorded1');
  await page.keyboard.press('Escape');
  await launch(1);
  await page.locator('[name=price]').fill('0');
  await expect(result).toContainText('unitPrice0 ₫');
  await page.locator('[name=dest]').selectOption('Catalog');
  await expect(result).toContainText('thumbnail07.png');
  await page.locator('[name=sku]').fill(' ');
  await expect(result).toContainText('Record rejected');
  await page.keyboard.press('Escape');
  await launch(2);
  await expect(result).toContainText('#1Overtime request');
  await expect(result).toContainText('Keyword rank#2');
  await expect(result).toContainText('Vector rank#1');
  await page.locator('[name=match]').selectOption('Keywords only');
  await expect(result).toContainText('#1Overtime report');
  await page.locator('[name=match]').selectOption('Exact phrase');
  await expect(result).toContainText('0 / 3');
  await page.locator('[name=match]').selectOption('Hybrid');
  await page.locator('[name=query]').fill('overtime report');
  await expect(result).toContainText('#1Overtime report');
  await page.locator('[name=query]').fill('overtime request');
  await expect(result).toContainText('#1Overtime request');
  await page.locator('[name=query]').fill('');
  await expect(result).toContainText('0 / 3');
  await page.keyboard.press('Escape');
  await launch(3);
  await page.locator('[value=rebuild]').click();
  await expect(result).toContainText('Restored');
  await page.locator('[name=object]').selectOption('File missing');
  await page.locator('[value=rebuild]').click();
  await expect(result).toContainText('No match');
  await page.keyboard.press('Escape');
  await page.locator('#step').click();
  await page.goto('/#demo-aws-queue');
  await page.locator('[value=replay]').click();
  await expect(result).toContainText('1 failed job');
  await page.locator('[name=source]').selectOption('Repaired');
  await page.locator('[value=replay]').click();
  await expect(result).toContainText('3 / 3');
  await page.keyboard.press('Escape');
  await page.locator('#step').click();
  await page.goto('/#demo-eventbridge-billing');
  await page.locator('[name=day]').selectOption('Monday');
  await expect(result).toContainText('MondayScheduled');
  await page.locator('[name=state]').selectOption('Paid');
  await expect(result).toContainText('Active schedules0');
  await page.keyboard.press('Escape');
  await launch(4);
  await page.locator('[value=edit]').click();
  await expect(result).toContainText('403');
  await page.locator('[name=scope]').selectOption('Read and edit');
  await page.locator('[value=edit]').click();
  await expect(result).toContainText('Revisions1');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/#mcp-permissions$/);
});
test('2026 ownership, manufacturing, payroll and internal chat', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#manufacturing');
  const lab = page.locator('#lab');
  const result = lab.locator('output');
  await expect(page.locator('#copy h2')).toContainText('finished units');
  await page.goto('/#demo-manufacturing');
  await lab.locator('[name=status]').selectOption('In repair');
  await expect(result).toContainText('P07');
  await lab.locator('[name=unit]').selectOption('F99');
  await expect(result).toContainText('No serial match');
  await page.keyboard.press('Escape');
  await page.locator('#copy [data-project="6"]').click();
  await page.goto('/#demo-hr-payroll');
  await lab.locator('[name=hours]').selectOption('2');
  await expect(result).toContainText('Approved hours8 h');
  await lab.locator('[value=approve]').click();
  await expect(result).toContainText('Approved hours10 h');
  await page.keyboard.press('Escape');
  await page.locator('#copy [data-project="7"]').click();
  await page.goto('/#demo-internal-chat');
  await lab.locator('[value=send]').click();
  await expect(lab).toContainText('Auto-reply to Minh');
  await lab.locator('[value=send]').click();
  await expect(lab).toContainText('No repeat reply');
  await lab.locator('[name=sender]').selectOption('Lan');
  await lab.locator('[value=send]').click();
  await expect(lab).toContainText('Auto-reply to Lan');
  await lab.locator('[name=when]').selectOption('14:00');
  await lab.locator('[value=send]').click();
  await expect(lab).toContainText('No automatic reply');
  await page.keyboard.press('Escape');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#copy')).toContainText('ERP foundation');
  await page.keyboard.press('PageDown');
  await expect(page.locator('#copy')).toContainText('AI chatbot');
  await page.keyboard.press('PageDown');
  await expect(page.locator('#copy')).toContainText('review code across all OneXAPIs projects');
  await page.keyboard.press('ArrowRight');
  for (const name of ['Storefront', 'webbuilder']) {
    await page.locator('#copy input').fill(name);
    await page.locator('#copy input').press('Enter');
    await expect(page.locator('#answer')).toContainText('was code review');
    await expect(page.locator('#source')).toBeHidden();
  }
});
