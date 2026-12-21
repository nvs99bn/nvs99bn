import { test, expect } from '@playwright/test';
test.use({ reducedMotion: 'reduce' });
test('mobile apps have distinct previews and locally loaded Vietnamese fonts', async ({ page }) => {
  await page.goto('/#checkout-retries');
  await expect(page.locator('#copy h2')).toContainText('Employee app');
  for (const app of ['Employee app', 'Retail POS', 'Retail Manager', 'Shop Lite', 'Employee app']) {
    await expect(page.locator('#copy h2')).toContainText(
      ['Retail POS', 'Employee app'].includes(app) ? app : 'iOS & Android',
    );
    await expect(page.locator('#trace')).toHaveText(app);
    await expect(page.locator('#visual canvas')).toHaveAttribute('aria-label', new RegExp(app));
    await expect(page.locator('#copy .tag')).toContainText(app);
    await page.locator('#step').click();
  }
  const fonts = await page.evaluate(async () =>
    Promise.all(
      ['760 40px "Manrope Variable"', '400 18px "Be Vietnam Pro"'].map(
        async (face) => (await document.fonts.load(face, 'Văn Sơn • Hóa đơn')).length,
      ),
    ),
  );
  expect(fonts.every((n) => n >= 2)).toBeTruthy();
});
test('Ask keeps the question local until a separate message action', async ({ page }) => {
  let posts = 0;
  page.on('request', (r) => {
    if (r.method() === 'POST') posts++;
  });
  await page.goto('/#ask');
  await page.locator('#copy input').fill('Do you build Android apps?');
  await expect(page.locator('#copy input')).toHaveCSS('outline-style', 'none');
  await expect(page.locator('#copy form')).toHaveCSS('outline-style', 'solid');
  await page.locator('#copy input').press('Enter');
  await expect(page.locator('#answer')).toContainText('iOS and Android');
  await page.locator('#copy [data-message]').click();
  await expect(page.locator('#message textarea')).toHaveValue('Do you build Android apps?');
  await expect(page.locator('#message a')).toHaveAttribute(
    'href',
    /^https:\/\/www\.linkedin\.com\/in\//,
  );
  await page.keyboard.press('Escape');
  await page.evaluate(() => {
    window.open = (url) => {
      window.draftUrl = url;
      return null;
    };
  });
  await page.locator('#copy [data-message]').click();
  const body = 'Question about HR & payroll + chat?\nThanks, Sơn';
  await page.locator('#message textarea').fill(body);
  await page.locator('#message [data-gmail]').click();
  const draft = new URL(await page.evaluate(() => window.draftUrl));
  expect(draft.origin).toBe('https://mail.google.com');
  expect(draft.searchParams.get('body')).toBe(body);
  expect(draft.searchParams.get('to')).toBe('hello@vsean.dev');
  expect(posts).toBe(0);
});

test('workflow models follow each project, advance and replay', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('/#manufacturing');
  for (const [width, height] of [
    [320, 568],
    [768, 1024],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    for (const [project, labels] of [
      [5, ['COMPONENT', 'ASSEMBLED', 'REPAIR']],
      [6, ['16:00', 'EXTRA', 'REVIEW DUE']],
      [4, ['READ ONLY', 'ALLOWED', 'BLOCKED']],
    ]) {
      await page.locator('#copy [data-project="' + project + '"]').click();
      const canvas = page.locator('#visual canvas');
      for (const label of labels) {
        await expect(canvas).toHaveAttribute('aria-label', new RegExp(label));
        await expect(page.locator('#step')).toBeInViewport();
        await page.locator('#step').click();
      }
      await expect(canvas).toHaveAttribute('aria-label', new RegExp(labels[0]));
    }
  }
  expect(errors).toEqual([]);
});
test('Recruiter questions use profile facts and provide relevant links', async ({ page }) => {
  await page.goto('/#ask');
  for (const [question, answer, href] of [
    ['What is your tech stack?', 'Python APIs'],
    ['Database experience?', 'MongoDB'],
    ['Do you know SQL?', 'does not document SQL'],
    ['What are your salary expectations?', 'compensation'],
    ['Bạn học chuyên ngành gì?', 'Information Technology'],
    ['When did you join?', 'May 2023'],
    ['Can you work remotely?', 'Vietnam'],
    ['Who leads the team?', 'flat structure'],
    ['Tell me about Daily Run', 'Workers AI', 'project-daily-run'],
    ['Team bạn có bao nhiêu người?', 'development team'],
    ['Bạn có tham gia phỏng vấn không?', 'candidate interviews'],
    ['Do you gather requirements?', 'directly from customers'],
    ['How many businesses use OneXEOS?', '1,500 businesses'],
    ['How do AI agents handle tickets?', 'final acceptance', 'ticket-workflow'],
    ['When did you start leading the team?', 'mid-2024'],
    ['What did you build in 2024?', 'ERP foundation'],
    ['What did you build in 2025?', 'AI chatbot'],
    ['Bạn làm chat bot gì?', 'AI chatbot'],
    ['Product or outsourcing?', 'product team'],
    ['What is your email?', 'hello@vsean.dev', 'mailto:hello@vsean.dev'],
    ['Your GitHub?', 'github.com/nvs99bn', 'https://github.com/nvs99bn'],
    ['Apps on the App Store?', 'OneXEOS', 'https://apps.apple.com/vn/app/onexeos/id6826167643'],
    ['OneXEOS employee app', 'HR and internal chat', 'checkout-retries#employee-app'],
    ['Team chat', 'unread summaries', 'internal-chat'],
    ['Which projects do you review?', 'across all OneXAPIs projects'],
    ['Web Builder and Flutter?', 'code review'],
    ['MCP', 'tool calls', 'mcp-permissions'],
    ['Do you know Rust?', 'don’t have that detail'],
  ]) {
    await page.locator('#copy input').fill(question);
    await page.locator('#copy input').press('Enter');
    await expect(page.locator('#answer')).toContainText(answer);
    if (href) await expect(page.locator('#source')).toHaveAttribute('href', href);
  }
});

test('Mentoring walkthrough links to the runnable checkout example', async ({ page }) => {
  await page.goto('/#team');
  await expect(page.locator('canvas')).toHaveAttribute('aria-label', /APPROVE SPEC/);
  await expect(page.locator('#copy')).toContainText('May 2023');
  await page.locator('#step').click();
  await expect(page.locator('#copy .desc')).toContainText('Flutter');
  await expect(page.locator('canvas')).toHaveAttribute('aria-label', /CODE \+ TEST/);
  await page.locator('#step').click();
  await expect(page.locator('#copy .desc')).toContainText('one receipt');
  await expect(page.locator('canvas')).toHaveAttribute('aria-label', /ACCEPTANCE/);
  await page.locator('#copy a[href*="leadership"]').click();
  await expect(page.locator('#leadership')).toBeInViewport();
  for (const href of ['examples/checkout.py', 'examples/test_checkout.py']) {
    await expect(page.locator('#leadership a[href="' + href + '"]')).toBeVisible();
    expect((await page.request.get('/' + href)).ok()).toBeTruthy();
  }
});
test('Product models follow their workflow and sync target', async ({ page }) => {
  await page.goto('/#platform-sync');
  const canvas = page.locator('#visual canvas');
  for (const [project, labels] of [
    [1, ['SKU 07', 'SKIP IMAGE', '2 SAVED']],
    [2, ['QUERY', 'RRF', 'FORM #1']],
    [3, ['INDEX FILES', 'QUEUED', 'SENT']],
    [7, ['AWAY', 'AUTO-REPLY', '3 ROWS']],
  ]) {
    await page.locator('#copy [data-project="' + project + '"]').click();
    for (const [i, label] of labels.entries()) {
      if (i) await page.locator('#step').click();
      await expect(canvas).toHaveAttribute('aria-label', new RegExp(label));
    }
    if (project === 1) {
      await page.locator('#target').click();
      await expect(canvas).toHaveAttribute('aria-label', /3 SAVED/);
      await page.locator('#target').click();
      await expect(canvas).toHaveAttribute('aria-label', /2 SAVED/);
    }
  }
});

test('Project navigation follows first contributions, keeping the demo separate', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('#copy [data-go="1"]').click();
  await expect(page.locator('.project-tabs button')).toHaveText([
    'AWS',
    'Sync',
    'AI',
    'Production',
    'HR',
    'Mobile',
    'MCP',
    'Chat',
  ]);
  await expect(page.locator('#copy .tag')).toContainText('May 2023');
  await expect(page.locator('#copy .desc')).toContainText('S3');
  await page.locator('#step').click();
  await expect(page.locator('#copy .desc')).toContainText('SQS');
  await page.locator('#step').click();
  await expect(page.locator('#copy .desc')).toContainText('EventBridge');
  await page.goto('/#employee-app');
  await expect(page.locator('#copy .desc')).toContainText('HR and internal chat');
  await expect(page.locator('#copy .product')).toHaveAttribute('href', /apps.apple.com/);
  await expect(page.locator('#copy [data-lab]')).toHaveCount(0);
  await page.locator('#copy .stack a').first().click();
  await page.locator('a[href$="#demo-employee-app"]').click();
  await expect(page.locator('#lab')).toContainText('Shift handover');
});
