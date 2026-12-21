import { test, expect } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });
test('a copied step restores the right point in the project', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (url) => (window.shared = url) },
    }),
  );
  await page.goto('/#manufacturing/3');
  await page.locator('#share').click();
  expect(await page.evaluate(() => window.shared)).toMatch(/#manufacturing\/3$/);
});
test('quick view opens the associated project in both languages', async ({ page }) => {
  await page.goto('/overview#manufacturing');
  await expect(page.locator('#read')).toHaveAttribute('href', 'manufacturing');
  const first = page.locator('#layers button').first();
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#detail b')).toHaveText('Problem');
  await page.locator('#layers button').last().click();
  await expect(page.locator('#explore')).toHaveAttribute('href', './#manufacturing/3');
  await page.locator('#language').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.locator('#layers button').last()).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#filters button').filter({ hasText: 'AWS' }).click();
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#read')).toHaveAttribute('href', 'eventbridge-billing');
  await page.locator('#read').click();
  await expect(page.locator('.decision p')).toHaveCount(3);
});
test('offline notes and quick view load after installation', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium');
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.goto('/overview#internal-chat');
  await expect(page.locator('#read')).toHaveAttribute('href', 'internal-chat');
  await page.locator('#read').click();
  await expect(page.locator('.decision p')).toHaveCount(3);
});

test('JD comparison stays local and links evidence in both languages', async ({ page }) => {
  const sent = [];
  page.on('request', (r) => {
    if ((r.postData() || '').includes('private-job') || r.url().includes('private-job'))
      sent.push(r.url());
  });
  await page.goto('/overview');
  await page.locator('#match summary').click();
  await page.locator('#jd').fill('private-job: AWS, Cognito, Step Functions, Flutter, Kubernetes');
  await page.locator('#compare').click();
  await expect(page.locator('#matches a').first()).toHaveAttribute('href', 'eventbridge-billing');
  await expect(page.locator('#matches')).toContainText('Kubernetes');
  await page.locator('#language').click();
  await expect(page.locator('#matches')).toContainText('Kỹ năng cần xác nhận');
  await page.locator('#clear-jd').click();
  await expect(page.locator('#jd')).toHaveValue('');
  expect(sent).toEqual([]);
});
test('Cloudflare answers require opt-in and fall back to local search on quota exhaustion', async ({
  page,
}) => {
  await page.route('**/vsean-ask.nvs99bn.workers.dev/api/assistant', (r) =>
    r.fulfill({ status: 429, headers: { 'Access-Control-Allow-Origin': '*' } }),
  );
  await page.route('http://127.0.0.1:8765/', async (r) => {
    const response = await r.fetch();
    await r.fulfill({
      response,
      body: (await response.text()).replace(
        '</head>',
        '<meta name="vsean-cloud" content="enabled"></head>',
      ),
    });
  });
  await page.goto('/#ask');
  await page.locator('#copy input').fill('Cognito');
  page.once('dialog', (d) => d.accept());
  await page.locator('.remote').click();
  await expect(page.locator('#answer')).toContainText('IAM');
  await expect(page.locator('#source')).toHaveAttribute('href', 'eventbridge-billing');
});

test('selected project dates and skills remain readable on hover in every theme', async ({
  page,
}) => {
  await page.goto('/overview');
  const cards = page.locator('.pick');
  await expect(cards).toHaveCount(9);
  for (let i = 0; i < 3; i++) {
    for (const card of await cards.all()) {
      await page
        .locator('#layers button')
        .nth(1)
        .evaluate((el) => el.click());
      await card.hover();
      await card.click();
      await expect(card).toHaveAttribute('aria-current', 'true');
      await expect(page.locator('#layers button').first()).toHaveAttribute('aria-pressed', 'true');
      const contrast = await card.evaluate((node) => {
        const luminosity = (color) =>
          color
            .match(/\d+/g)
            .slice(0, 3)
            .reduce((sum, val, index) => {
              const c = Number(val) / 255;
              return (
                sum +
                [0.2126, 0.7152, 0.0722][index] *
                  (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
              );
            }, 0);
        const bg = luminosity(getComputedStyle(node).backgroundColor);
        return Math.min(
          ...[...node.children].map((e) => {
            const fg = luminosity(getComputedStyle(e).color);
            return (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
          }),
        );
      });
      expect(contrast).toBeGreaterThanOrEqual(4.5);
    }
    await page.locator('#theme').click();
  }
});
