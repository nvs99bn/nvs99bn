import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mobileQuality } from './render-quality.js';

test('slow frames reduce resolution within limits and require sustained recovery', () => {
  const q = mobileQuality();
  const feed = (ms, count) => {
    for (let i = 0; i < count; i++) q.sample(ms);
  };
  feed(33, 100);
  assert.equal(q.scale, 1);
  feed(100, 16);
  assert.equal(q.scale, 0.84);
  feed(100, 80);
  assert.equal(q.scale, 0.7);
  feed(16, 400);
  assert.equal(q.scale, 0.7);
  feed(16, 100);
  assert.equal(q.scale, 0.84);
  feed(16, 500);
  assert.equal(q.scale, 1);
});
test('interruptions do not trigger a quality change', () => {
  const q = mobileQuality();
  for (let i = 0; i < 12; i++) {
    q.sample(200);
    q.sample(2000);
  }
  assert.equal(q.scale, 1);
});
