import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.js';
const origin = 'https://vsean.dev';
const allow = { limit: async () => ({ success: true }) };
const env = {
  ASK_LIMIT: allow,
  SITE_LIMIT: allow,
  AI: { run: async () => ({ response: 'Verified reply' }) },
};
const request = (question, headers = {}, context) => {
  const body = JSON.stringify({ question, lang: 'vi', context });
  return new Request('https://example.org/api/assistant', {
    method: 'POST',
    body,
    headers: {
      origin,
      'content-type': 'application/json',
      'content-length': String(Buffer.byteLength(body)),
      ...headers,
    },
  });
};
test('reject invalid requests before using AI', async () => {
  for (const [req, code] of [
    [request('AWS', { origin: 'https://example.org' }), 403],
    [request('a'.repeat(161)), 400],
    [request('AWS', { 'content-length': '9000' }), 413],
    [request('AWS', { 'content-type': 'text/plain' }), 415],
  ]) {
    assert.equal((await worker.fetch(req, env)).status, code);
  }
  assert.equal(
    (
      await worker.fetch(request('AWS'), {
        ...env,
        ASK_LIMIT: { limit: async () => ({ success: false }) },
      })
    ).status,
    429,
  );
});
test('use public facts when offline and exclude unrelated questions', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw Error('offline');
  });
  for (const [q, expected, context] of [
    ['Chấm công và tiền lương', 'hr-payroll'],
    ['Cognito IAM', 'eventbridge-billing'],
    ['How did it impact the team?', 'ticket-workflow'],
    ['How did it impact the team?', 'internal-chat', 'internal-chat'],
    ['What was the outcome?', 'manufacturing', 'manufacturing'],
    ['politics', undefined],
  ]) {
    const r = await worker.fetch(request(q, {}, context), env);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('access-control-allow-origin'), origin);
    assert.equal((await r.json()).sources[0], expected);
  }
  const unavailable = {
    ...env,
    AI: {
      run: async () => {
        throw Error('quota');
      },
    },
  };
  const scoped = await worker.fetch(
    request('How did he verify order sync with AWS Step Functions?'),
    {
      ...env,
      AI: {
        run: async (_, options) => {
          const payload = options.messages[1].content;
          assert.match(payload, /original inputs/);
          assert.doesNotMatch(payload, /EventBridge/);
          return { response: 'Step Functions' };
        },
      },
    },
  );
  assert.deepEqual((await scoped.json()).sources, ['eventbridge-billing']);
  assert.equal((await worker.fetch(request('AWS'), unavailable)).status, 503);
});

test('metrics store only predefined actions and pages', async () => {
  const saved = [];
  const fake = {
    EVENT_LIMIT: allow,
    METRICS: { prepare: () => ({ bind: (...args) => ({ run: () => saved.push(args) }) }) },
  };
  const post = async (target, headers = {}, event = 'view') =>
    worker.fetch(
      new Request('https://example.org/api/events', {
        method: 'POST',
        headers: {
          origin,
          'content-type': 'application/json',
          'content-length': '100',
          ...headers,
        },
        body: JSON.stringify({ event, target, question: 'private' }),
      }),
      fake,
    );
  assert.equal((await post('hr-payroll')).status, 200);
  assert.equal((await post('private')).status, 400);
  await post('home', { 'Sec-GPC': '1' });
  assert.equal((await post('private', {}, 'contact')).status, 400);
  await post('form', { DNT: '1' }, 'contact');
  await post('accepted', {}, 'contact');
  await post('card');
  await post('card-qr');
  await post('vcard', {}, 'download');
  await post('photo', {}, 'share');
  assert.deepEqual(saved, [
    ['view', 'hr-payroll'],
    ['contact', 'accepted'],
    ['view', 'card'],
    ['view', 'card-qr'],
    ['download', 'vcard'],
    ['share', 'photo'],
  ]);
});

test('contact gate rejects foreign origins, honeypots and unexpected fields', async () => {
  const sent = [];
  const body = { website: '' };
  const post = (data = body, site = origin, limit = allow) => {
    const json = JSON.stringify(data);
    return worker.fetch(
      new Request('https://example.org/api/contact', {
        method: 'POST',
        headers: {
          origin: site,
          'content-type': 'application/json',
          'content-length': String(Buffer.byteLength(json)),
        },
        body: json,
      }),
      { MAIL_LIMIT: limit, MAIL_TOTAL: allow, EMAIL: { send: async (mail) => sent.push(mail) } },
    );
  };
  assert.equal((await post(body, 'https://example.org')).status, 403);
  for (const data of [null, {}, { website: 'spam' }, { ...body, question: 'private' }])
    assert.equal((await post(data)).status, 400);
  assert.equal((await post(body, origin, { limit: async () => ({ success: false }) })).status, 429);
  assert.deepEqual(await (await post()).json(), { allowed: true });
  const form = { website: '', reply: 'guest@example.org', question: 'Hello' };
  for (const fields of [
    { website: 'spam' },
    { reply: 'x@example.org\r\nBcc:a@example.org' },
    { question: ' ' },
    { to: 'x@example.net' },
    { question: 'x'.repeat(1201) },
  ])
    assert.equal((await post({ ...form, ...fields })).status, 400);
  assert.equal(sent.length, 0);
  assert.equal((await post(form)).status, 201);
  assert.equal(sent[0].to, 'nvs99bn@gmail.com');
  assert.equal(sent[0].replyTo, form.reply);
  assert.equal(sent[0].text.endsWith('Hello'), true);
});
