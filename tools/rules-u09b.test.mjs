// Ledger build-out, unit U09, second file: 4gb (UGC chat and clocks),
// 4gn and 4go (Zernio first, the agency's own Meta app as fallback).
// Each test fails when its rule breaks.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const read = (p) => fs.readFileSync(p, 'utf8');
const Z = await import('../packages/connect-zernio/src/rules.ts');
const IN = { platform: 'instagram', profileId: 'p1',
  redirectUrl: 'https://app.example.test/done' };
// the v2 connect call (POST /v2/connections, e30ccb067) carries its
// scopes and welcome flag in the JSON body, not in the address
const bodyOf = (r) => JSON.parse(r.body);
const scopes = (r) => {
  const b = bodyOf(r).scopes;
  return Array.isArray(b) ? b.join(',') : null;
};

// ---- 4gn / 4go: Zernio first, posting rights only ----------------------
test('4go: the Zernio connect asks for posting rights only by default',
  () => {
    assert.deepEqual([...Z.POSTING_ONLY], ['posting']);
    assert.equal(scopes(Z.connectRequest('k', IN)), 'posting');
    assert.equal(scopes(Z.connectRequest('k',
      { ...IN, platform: 'facebook' })), 'posting');
  });

test('4go: a wider area is asked for only when it is named', () => {
  const r = Z.connectRequest('k', { ...IN, areas: ['posting', 'analytics'] });
  assert.equal(scopes(r), 'posting,analytics');
  assert.throws(() => Z.connectRequest('k', { ...IN, areas: ['everything'] }),
    /unknown area/);
  assert.throws(() => Z.connectRequest('k', { ...IN, areas: [] }),
    /no area/);
});

test('4gn: every connect call carries scopes, bar the platforms that '
  + 'refuse them', () => {
  for (const p of ['instagram', 'facebook', 'tiktok', 'youtube', 'linkedin']) {
    assert.ok(scopes(Z.connectRequest('k', { ...IN, platform: p })), p);
  }
  for (const p of Z.SCOPE_REFUSING) {
    assert.equal(scopes(Z.connectRequest('k', { ...IN, platform: p })), null,
      p);
  }
});

test('4go: the client sees the agency welcome screen by default', () => {
  const q = bodyOf(Z.connectRequest('k', IN));
  assert.equal(q.welcome, true);
  assert.throws(() => Z.connectRequest('k',
    { ...IN, handoff: true, welcome: false }), /handoff/);
});

test('4go: a post with no schedule is refused, a replay is not a retry',
  () => {
    const P = { content: 'x', idempotencyKey: 'k1', scheduledFor:
      '2026-12-21T05:00:00Z', platforms: [{ platform: 'instagram',
        accountId: 'a' }] };
    assert.equal(Z.postRequest('k', P).headers['idempotency-key'], 'k1');
    const { scheduledFor, ...bare } = P;
    assert.throws(() => Z.postRequest('k', bare), /draft/);
    assert.equal(Z.postOutcome(207, {}), 'partial');
    assert.equal(Z.postOutcome(200, {}), 'posted');
  });

test('4gn: the package, its tests and the fallback route are in place',
  () => {
    const pkg = JSON.parse(read('packages/connect-zernio/package.json'));
    assert.equal(pkg.name, '@payroll/marketing-connect-zernio');
    assert.ok(fs.existsSync('packages/connect-zernio/tests/zernio.test.ts'));
    assert.match(read('packages/connect-zernio/src/index.ts'),
      /createZernio/);
    const t = read('docs/plan/app-connect.md');
    assert.ok(t.indexOf('First choice: a connect service')
      < t.indexOf('Fallback: the agency'));
    assert.ok(fs.existsSync('packages/connect-meta/src/index.ts'),
      'the own-app fallback (Meta) stays built');
  });

test('4go: the Zernio package sends only to the agreed API address', () => {
  assert.equal(Z.ZERNIO_API, 'https://api.zernio.com/v2');
  const src = read('packages/connect-zernio/src/client.ts')
    + read('packages/connect-zernio/src/rules.ts');
  // the code only: a link in a comment is not an address it sends to
  const code = src.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/
    .test(l)).join('\n');
  const hosts = [...code.matchAll(/https?:\/\/[^\s"'`/]+/g)]
    .map((m) => m[0]);
  assert.deepEqual([...new Set(hosts)], ['https://api.zernio.com']);
});

// ---- 4gb: the UGC chat and the clocks ----------------------------------
test('4gb: the engine holds the owner days: 3 accept, 5 deliver, 3 client',
  () => {
    const t = read('packages/engine/src/marketing/ugc-clocks.ts');
    assert.match(t, /MARKETING_UGC_ACCEPT_DAYS = 3/);
    assert.match(t, /MARKETING_UGC_DELIVER_DAYS = 5/);
    assert.match(t, /MARKETING_UGC_CLIENT_DAYS = 3/);
    assert.match(read('packages/engine/src/marketing/ugc-rules.ts'),
      /MARKETING_UGC_SILENT_DAYS = 3/);
    assert.match(read('packages/engine/src/marketing/index.ts'),
      /ugc-chat[\s\S]*ugc-clocks/);
  });

test('4gb: the chat and clock tests pass (real vitest run)', () => {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  env.NO_COLOR = '1'; // CI sets FORCE_COLOR, which colours the summary
  delete env.FORCE_COLOR;
  const r = spawnSync('npx', ['vitest', 'run', 'tests/marketing/ugc-4gb'
    + '.test.ts', 'tests/marketing/ugc-rules.test.ts'],
  { cwd: 'packages/engine', encoding: 'utf8', env, timeout: 280_000 });
  assert.equal(r.status, 0, (r.stdout + r.stderr).slice(-600));
  const plain = (r.stdout + r.stderr).replace(/\x1b\[[0-9;]*m/g, '');
  assert.match(plain, /Tests\s+\d+ passed/);
  const src = read('packages/engine/tests/marketing/ugc-4gb.test.ts');
  for (const n of ['hides a phone number', 'refunds in full after 3 days',
    'a silent client loses the slot', 'one reshoot']) {
    assert.ok(src.includes(n), n);
  }
});
