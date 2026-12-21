import { test, expect } from '@playwright/test';
test.use({
  serviceWorkers: 'block',
  reducedMotion: 'reduce',
  viewport: { width: 375, height: 667 },
});
test('direct email requires a reply address and retains the draft until acceptance', async ({
  page,
}) => {
  const host = 'https://nvs99bn.github.io/nvs99bn/';
  const posts = [];
  let result = 502;
  await page.route('**/*', async (route) => {
    const req = route.request(),
      url = req.url();
    if (url.startsWith(host)) {
      const response = await route.fetch({
        url: 'http://127.0.0.1:8765/' + url.slice(host.length),
      });
      return route.fulfill({ response });
    }
    if (url === 'https://vsean-ask.nvs99bn.workers.dev/api/contact') {
      expect(req.postDataJSON()).toEqual({ website: '' });
      return route.fulfill({
        status: result === 429 ? 429 : 200,
        headers: { 'Access-Control-Allow-Origin': '*' },
        json: { allowed: true },
      });
    }
    if (url === 'https://formsubmit.co/ajax/nvs99bn@gmail.com') {
      posts.push(req.postDataJSON());
      return route.fulfill({
        status: result === 502 ? 502 : 200,
        headers: { 'Access-Control-Allow-Origin': '*' },
        json: { success: result === 201 ? 'true' : 'false' },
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
  await expect(dialog.locator('.draft-hint')).toContainText('30 ngày');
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
  expect(posts).toHaveLength(3);
  expect(posts[0]).toMatchObject({ email: 'visitor@example.org', message: 'Ch\u00e0o S\u01a1n!' });
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});
