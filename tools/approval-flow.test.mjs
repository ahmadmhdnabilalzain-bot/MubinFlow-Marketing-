import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readySteps } from './lib/approval-flow.mjs';
import { loadLifecycle } from './lib/split.mjs';

const root = new URL('..', import.meta.url).pathname;
const org = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'));
const life = loadLifecycle(root, org).data;

test('4rd: steps whose inputs are ready start side by side', () => {
  const state = { 'client-brief': 'signed-off',
    'brand-guidelines': 'signed-off' };
  const ready = readySteps(life, state);
  assert.ok(ready.length >= 2, ready.join());
  assert.ok(!ready.includes('client-brief'));
  const none = readySteps(life, {});
  assert.ok(!none.includes('website-concept'));
});

test('4rd: a step waits until its needs are signed off', () => {
  const need = life.artifacts['website-concept'].needs
    .map((n) => n.artifact);
  const state = Object.fromEntries(need.map((n) => [n, 'draft']));
  assert.ok(!readySteps(life, state).includes('website-concept'));
  const ok = Object.fromEntries(need.map((n) => [n, 'signed-off']));
  assert.ok(readySteps(life, ok).includes('website-concept'));
});
