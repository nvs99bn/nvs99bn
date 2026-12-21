import { test, expect } from '@playwright/test';
test('Explore normal and failed flows and share a translated step', async ({ page }) => {
  await page.goto('/engineering');
  const topics = page.locator('#topics a');
  await expect(topics).toHaveCount(6);
  for (const topic of await topics.all()) {
    await topic.click();
    await expect(topic).toHaveAttribute('aria-current', 'true');
    for (let i = 0; i < 4; i++) {
      await expect(page.locator('#nodes button').nth(i)).toHaveAttribute('aria-pressed', 'true');
      const text = await page.locator('#explanation').innerText();
      expect(text.length).toBeGreaterThan(10);
      await page.click('#fault');
      await expect(page.locator('#explanation')).not.toHaveText(text);
      await page.click('#normal');
      await page.click('#next');
    }
  }
  await page.goto('/engineering#checkout/3/fault');
  await page.click('#language');
  await expect(page).toHaveURL(/engineering-vi#checkout\/3\/fault$/);
  await expect(page.locator('#fault')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#position')).toContainText('03');
  await page.click('#essay');
  await expect(page.locator('article')).toBeVisible();
  await page.click('article .reading a:last-child');
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
});
for (const width of [320, 390, 430]) {
  test('Library fits at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const slug of ['engineering-vi', 'blog', 'trace-a-repair-vi', 'overnight-ticket']) {
      await page.goto('/' + slug);
      await page.click('#theme');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    }
  });
}

test('Daily Run offers a bilingual public demo without a repository link', async ({ page }) => {
  await page.goto('/projects');
  await page.locator('a.entry[href="project-daily-run"]').click();
  await page.click('#language');
  await expect(page).toHaveURL(/project-daily-run-vi$/);
  await expect(page.locator('article h1')).toHaveText('Daily Run');
  await expect(page.locator('article .reading a')).toHaveCount(1);
  await expect(page.locator('article .reading a')).toHaveAttribute(
    'href',
    'https://run.vsean.dev/',
  );
});

test('Journal filters, language links, sections and interactive examples', async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/blog');
  await page.locator('[data-topic="product"]').click();
  await expect(page.locator('.story:visible')).toHaveCount(1);
  await page.click('#language');
  await expect(page).toHaveURL(/blog-vi#product$/);
  await page.locator('.featured-story').click();
  await expect(page.locator('article')).toBeVisible();
  await page.locator('.contents summary').click();
  await page.locator('.contents details a').first().click();
  await page.click('#language');
  await expect(page).toHaveURL(/trace-a-repair#section-1$/);
  for (const path of [
    'trace-a-repair',
    'retry-receipt-vi',
    'overnight-ticket',
    'aws-recovery',
    'daily-run-vi',
    'mcp-payroll',
    'mcp-payroll-vi',
  ]) {
    await page.goto('/' + path);
    const first = await page.locator('.jd-result').innerText();
    await page.locator('.jd-options button').last().click();
    await expect(page.locator('.jd-result')).not.toHaveText(first);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      375,
    );
  }
  for (const path of ['/feed.xml', '/feed-vi.xml']) {
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    expect(await response.text()).toContain('<rss');
  }
});
