import { test, expect } from '@playwright/test';
test.use({
  serviceWorkers: 'block',
  reducedMotion: 'reduce',
  viewport: { width: 375, height: 667 },
});
test('direct email requires a reply address and retains the draft until acceptance', async ({
  page,
}) => {
  const host = 'https://vsean.dev/';
  const posts = [],
    metrics = [];
  let result = 502;
  await page.route('**/*', async (route) => {
    const req = route.request(),
      url = req.url();
    if (url.endsWith('/api/events')) {
      const data = req.postDataJSON();
      if (data.event === 'contact') metrics.push(data);
      return route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: { ok: true } });
    }
    if (url.startsWith(host)) {
      const response = await route.fetch({
        url: 'http://127.0.0.1:8765/' + url.slice(host.length),
      });
      return route.fulfill({ response });
    }
    if (url === 'https://vsean-ask.nvs99bn.workers.dev/api/contact') {
      posts.push(req.postDataJSON());
      return route.fulfill({
        status: result,
        headers: { 'Access-Control-Allow-Origin': '*' },
        json: { accepted: result === 201 },
      });
    }
    return route.abort();
  });
  await page.goto(host + '#ask');
  await page.locator('#language').click();
  await page.waitForSelector('html[lang=vi]');
  await page.locator('#copy [data-message]').click();
  const dialog = page.locator('#message');
  const send = dialog.locator('[type=submit]'),
    message = dialog.locator('textarea'),
    reply = dialog.locator('[name=reply]');
  await expect(send).toHaveText('Gửi trực tiếp');
  await expect(dialog.locator('.draft-hint')).toContainText('Cloudflare');
  await message.fill('Chào Sơn!');
  await send.click();
  expect(posts).toHaveLength(0);
  await reply.fill('visitor@example.org');
  await send.click();
  await expect(dialog.getByRole('status')).toContainText('Chưa xác nhận');
  await expect(message).toHaveValue('Chào Sơn!');
  await expect(reply).toHaveValue('visitor@example.org');
  page.once('dialog', (d) => d.dismiss());
  await send.click();
  expect(posts).toHaveLength(1);
  await reply.fill('other@example.org');
  result = 429;
  await send.click();
  await expect(dialog.getByRole('status')).toContainText('một phút');
  result = 200;
  await send.click();
  await expect(dialog.getByRole('status')).toContainText('Gmail');
  await expect(message).toHaveValue('Ch\u00e0o S\u01a1n!');
  result = 201;
  await send.click();
  await expect(dialog.getByRole('status')).toHaveText('Đã gửi thư.');
  await expect(message).toHaveValue('');
  await expect
    .poll(() => metrics)
    .toEqual([
      { event: 'contact', target: 'form' },
      { event: 'contact', target: 'accepted' },
    ]);
  expect(posts).toHaveLength(4);
  expect(posts[0]).toMatchObject({
    website: '',
    reply: 'visitor@example.org',
    question: 'Ch\u00e0o S\u01a1n!',
  });
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});

test('privacy preferences suppress the Web Analytics beacon and event totals', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }),
  );
  const calls = [];
  await page.route('**/*', async (route) => {
    const u = route.request().url();
    if (u === 'https://vsean.dev/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<script src="/portfolio.js"></script>',
      });
    if (u === 'https://vsean.dev/portfolio.js')
      return route.fulfill({ path: 'portfolio.js', contentType: 'application/javascript' });
    if (u.includes('cloudflareinsights') || u.endsWith('/api/events')) calls.push(u);
    return route.abort();
  });
  await page.goto('https://vsean.dev/');
  expect(await page.evaluate(() => typeof window.countVisit)).toBe('undefined');
  expect(calls).toEqual([]);
});
