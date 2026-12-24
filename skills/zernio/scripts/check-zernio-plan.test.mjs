import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPlan } from './check-zernio-plan.mjs';

const sound = () => ({
  accounts: [
    { id: 'a1', platform: 'instagram', scopes: ['posting'] },
    { id: 'a2', platform: 'threads', scopes: ['posting'] },
  ],
  posts: [{
    id: 'p1', idempotencyKey: 'k1', content: 'Fresh bread at 7',
    scheduledFor: '2027-01-05T19:30:00', timezone: 'Asia/Dubai',
    media: [{ type: 'image', sizeMB: 2 }],
    platforms: [
      { platform: 'instagram', accountId: 'a1' },
      { platform: 'threads', accountId: 'a2' },
    ],
  }],
  cost: { workspaceBefore: 0, clientAccounts: 5 },
});

const settings = (p) => checkPlan(p).map((f) => f.setting);

test('a sound plan raises no flag', () => {
  assert.deepEqual(checkPlan(sound()), []);
});

test('a time with no zone is read as UTC', () => {
  const p = sound();
  delete p.posts[0].timezone;
  const f = checkPlan(p).find((x) => x.setting === 'timezone');
  assert.ok(f);
  assert.equal(f.severity, 'error');
  assert.ok(f.reason && f.fix);
});

test('edge: an absolute time with +04:00 needs no zone field', () => {
  const p = sound();
  delete p.posts[0].timezone;
  p.posts[0].scheduledFor = '2027-01-05T19:30:00+04:00';
  assert.deepEqual(settings(p), []);
});

test('a caption over the Threads limit needs customContent', () => {
  const p = sound();
  p.posts[0].content = 'x'.repeat(501);
  assert.ok(settings(p).includes('caption'));
  p.posts[0].platforms[1].customContent = 'short';
  assert.deepEqual(settings(p), ['caption'].filter(() => false));
});

test('edge: exactly 500 characters passes on Threads', () => {
  const p = sound();
  p.posts[0].content = 'x'.repeat(500);
  assert.deepEqual(settings(p), []);
});

test('a missing or reused idempotency key is an error', () => {
  const p = sound();
  delete p.posts[0].idempotencyKey;
  assert.ok(settings(p).includes('idempotency'));
  const q = sound();
  q.posts.push({ ...q.posts[0], id: 'p2' });
  assert.ok(settings(q).includes('idempotency'));
});

test('ads scope or no scope list is flagged', () => {
  const p = sound();
  p.accounts[0].scopes = ['posting', 'ads'];
  assert.ok(settings(p).includes('scopes'));
  p.accounts[0].scopes = [];
  assert.ok(settings(p).includes('scopes'));
});

test('edge: a first comment without comments scope only warns', () => {
  const p = sound();
  p.posts[0].platforms[0].firstComment = 'link';
  const f = checkPlan(p).find((x) => x.setting === 'scopes');
  assert.equal(f.severity, 'warn');
});

test('oversize image and long video are flagged', () => {
  const p = sound();
  p.posts[0].media = [{ type: 'image', sizeMB: 9 }];
  assert.ok(settings(p).includes('media'));
  p.posts[0].media = [{ type: 'video', durationSec: 400 }];
  assert.ok(settings(p).includes('media'));
});

test('TikTok flags and a Pinterest board are required', () => {
  const p = sound();
  p.posts[0].platforms.push({ platform: 'tiktok', accountId: 'a3' });
  p.posts[0].platforms.push({ platform: 'pinterest', accountId: 'a4' });
  assert.equal(settings(p).filter((s) => s === 'fields').length, 2);
});

test('cost: a cost above half the package price is flagged (4uk)', () => {
  const p = sound();
  assert.deepEqual(settings(p), []);
  p.cost = { workspaceBefore: 5, clientAccounts: 600 };
  const f = checkPlan(p).find((x) => x.setting === 'cost');
  assert.equal(f.severity, 'error');
  assert.match(f.reason, /AED 2956: above half the fixed/);
  assert.doesNotMatch(f.reason + f.fix, /x 5|times five/i);
});

test('cost: a cost within half the price raises nothing', () => {
  const p = sound();
  p.cost = { workspaceBefore: 5, clientAccounts: 5 };
  assert.equal(checkPlan(p).find((x) => x.setting === 'cost'), undefined);
});

test('edge: past ten workspace accounts the same client is cheap', () => {
  const p = sound();
  p.cost = { workspaceBefore: 10, clientAccounts: 5 };
  assert.deepEqual(settings(p), []);
});

test('more than 25 posts an hour on one account is held', () => {
  const p = sound();
  p.posts = Array.from({ length: 26 }, (_, i) => ({
    ...sound().posts[0], id: `p${i}`, idempotencyKey: `k${i}`,
    platforms: [{ platform: 'instagram', accountId: 'a1' }],
  }));
  assert.ok(settings(p).includes('cap'));
});

const NOW = '2027-01-01T00:00:00Z';
const times = (change) => {
  const p = sound();
  change(p.posts[0]);
  return checkPlan(p, { now: NOW }).filter((f) => f.setting === 'time')
    .map((f) => `${f.severity}: ${f.reason}`);
};

test('a date gone by is an error: it would post at once', () => {
  const [f] = times((x) => { x.scheduledFor = '2026-12-05T19:30:00'; });
  assert.match(f, /^error: .*gone by/);
});

test('a row over 15 minutes from the calendar time is an error', () => {
  const off = times((x) => { x.calendarAt = '2027-01-05T15:14:00Z'; });
  assert.match(off[0], /^error: .*calendar/);
  assert.deepEqual(times((x) => {
    x.calendarAt = '2027-01-05T15:15:00Z';
  }), []);
});

test('a date that is not in the calendar is flagged', () => {
  for (const at of ['2027-02-30T10:00:00+04:00', '2027-04-31T10:00:00+04:00']) {
    const out = checkPlan({ posts: [{ id: 'p1', content: 'x',
      scheduledFor: at, platforms: [{ platform: 'instagram' }] }] },
    { now: '2026-12-21T06:00:00Z' });
    assert.match(out.map((f) => f.reason).join(), /not a real date/);
  }
});
