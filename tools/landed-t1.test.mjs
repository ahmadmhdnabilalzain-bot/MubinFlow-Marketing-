// Checks that the Zernio mastery unit landed (LEDGER 4go, 4gq, 4gs,
// 4gt): the pack, its sources, router lines, checker, questions and
// the register entry.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { checkPlan }
  from '../skills/zernio/scripts/check-zernio-plan.mjs';

const PACK = 'skills/zernio';
const read = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');
const TOPICS = [
  'account-model', 'connect-flow', 'connect-per-platform',
  'scopes-and-access', 'posting-request', 'media-and-uploads',
  'instagram-posting', 'facebook-posting', 'tiktok-posting',
  'other-platforms-posting', 'captions-and-first-comment',
  'scheduling-and-queues', 'time-zones-gulf', 'rate-limits-and-caps',
  'errors-and-retries', 'webhooks', 'analytics', 'pricing-and-cost',
  'limits-against-native', 'advanced-methods',
  'playbook-schedule-a-month', 'examples-cafe-clinic',
  'examples-b2b-gym',
].map((n) => `${n}.md`);
const HOLDERS = ['social-media-manager', 'community-manager',
  'account-manager'];

test('every topic file exists, is dated and is in the router', () => {
  const skill = read('SKILL.md');
  for (const f of TOPICS) {
    assert.ok(fs.existsSync(path.join(PACK, f)), f);
    assert.match(read(f), /^Verified: 2026-12-\d\d$/m, f);
    assert.ok(skill.includes(`](${f})`), `router names ${f}`);
  }
});

test('every cited source was retrieved in December 2026', () => {
  const sources = read('sources.md');
  const blocks = sources.split(/^## /m).slice(1);
  assert.ok(blocks.length >= 30, 'at least 30 sources');
  for (const b of blocks) {
    assert.match(b, /retrieved: 2026-12-\d\d/);
    assert.match(b, /url: https:\/\/docs\.zernio\.com\//);
  }
});

test('the pack is registered as a shared pack', () => {
  const packs = JSON.parse(fs.readFileSync('org/packs.json', 'utf8'));
  const found = JSON.stringify(packs).includes('"zernio"');
  assert.ok(found);
  assert.match(JSON.stringify(packs), /"zernio":\s*\{\s*"kind":\s*"shared"/);
});

test('the holders route to the pack within 250 lines', () => {
  for (const h of HOLDERS) {
    const text = fs.readFileSync(`skills/${h}/SKILL.md`, 'utf8');
    assert.ok(text.includes('](../zernio/SKILL.md)'), h);
    assert.ok(text.split('\n').length - 1 <= 250, `${h} length`);
  }
});

test('the questions file has 30 or more keyed questions', () => {
  const q = fs.readFileSync('evals/zernio/questions.md', 'utf8');
  assert.ok((q.match(/^### Q\d+$/gm) || []).length >= 30);
  assert.ok((q.match(/^Expected answer:/gm) || []).length >= 30);
  for (const f of q.matchAll(/^File: `([^`]+)`/gm)) {
    assert.ok(fs.existsSync(path.join(PACK, f[1])), f[1]);
  }
});

test('the checker is linked from the playbook and works', () => {
  assert.match(read('playbook-schedule-a-month.md'),
    /check-zernio-plan\.mjs/);
  assert.ok(fs.existsSync(path.join(PACK,
    'scripts/check-zernio-plan.test.mjs')));
  const bad = { posts: [{ id: 'x', platforms: [{ platform: 'instagram',
    accountId: 'a', scheduledFor: '2027-01-05T19:30:00' }] }] };
  const names = checkPlan(bad).map((f) => f.setting);
  assert.ok(names.includes('timezone') && names.includes('idempotency'));
});

test('owner rules are in the pack', () => {
  const all = TOPICS.map(read).join('\n') + read('SKILL.md');
  for (const w of ['4ul', '4uo', '4uk', 'Asia/Dubai', 'posting only']) {
    assert.ok(all.toLowerCase().includes(w.toLowerCase()), w);
  }
  // 5ca: the page tells no figure
  assert.match(read('pricing-and-cost.md').replace(/[>\s]+/g, ' '),
    /No price figure is told/);
  assert.doesNotMatch(read('pricing-and-cost.md'), /AED ?[58],000/);
});

// LEDGER 4gq: the scheduling service connects for posting rights only.
const accountsWith = (scopes) => ({ accounts: [{ id: 'a1',
  platform: 'instagram', scopes }], posts: [], cost: {} });
const scopeFaults = (scopes) => checkPlan(accountsWith(scopes))
  .filter((f) => f.setting === 'scopes' && f.severity === 'error');

test('posting-only scope: ads or every scope is an error (4gq)', () => {
  assert.deepEqual(scopeFaults(['posting']), []);
  assert.deepEqual(scopeFaults(['posting', 'analytics']), []);
  assert.equal(scopeFaults(['posting', 'ads']).length, 1);
  assert.equal(scopeFaults([]).length, 1, 'no list means every scope');
});

test('posting scope: the playbook and the pack say so (4ul)', () => {
  const play = read('playbook-schedule-a-month.md').toLowerCase();
  assert.match(play, /scopes=posting/);
  const scopes = read('scopes-and-access.md');
  assert.match(scopes.replace(/\s+/g, ' '),
    /posting rights and read-only numbers \(LEDGER 4ul\)/);
  assert.match(scopes, /## Posting only/);
});
