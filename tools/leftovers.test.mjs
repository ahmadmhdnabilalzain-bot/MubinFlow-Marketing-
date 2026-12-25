// Leftovers of the rules units (LEDGER 4gj, 4gk, 4ma, 3g): each
// test fails when its rule breaks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateLifecycle } from './gen-policy.mjs';
import { ROUTE_IDS, routeOf } from './lib/routes.mjs';
import { loadPacks } from './lib/config.mjs';
import { validatePack } from './lib/pack.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

test('4gj, 4gk: UGC content is a service on its own', () => {
  assert.ok(ROUTE_IDS.includes('ugc'));
  const ugc = routeOf(json('org/services.json').routes, 'ugc');
  assert.ok(ugc, 'org/services.json has no ugc route');
  assert.ok(ugc.services.includes('standalone'));
  assert.equal(ugc.available, false);
});

test('4ma: notLive is carried to the lifecycle, and only as true', () => {
  const life = json('org/lifecycle/execution.json').artifacts;
  assert.equal(life['seo-audit'].notLive, true);
  assert.equal(life['keyword-map'].notLive, true);
  assert.equal(json('org/lifecycle/production.json')
    .artifacts['content-calendar'].notLive, true);
  const row = (v) => [{ stage: 'execution', order: ['a'], artifacts: {
    a: { needs: [], cadence: 'once', clientApproval: 'none',
      release: false, feeds: [], notLive: v } } }];
  const arts = { artifacts: [{ id: 'a' }] };
  assert.match(generateLifecycle(arts, row(true)), /notLive: true/);
  assert.throws(() => generateLifecycle(arts, row(false)),
    /notLive is not true/);
});

test('3g: the pack check reports untagged facts over the baseline',
  () => {
    const packs = loadPacks(ROOT);
    const packDir = path.join(ROOT, 'skills', 'seo-specialist');
    const run = (baseline) => validatePack({ root: ROOT, packDir, packs,
      baseline }).problems.filter((p) => p.check === 'citations'
      && /no \[S#\]/.test(p.message));
    assert.equal(run(undefined).length, 0);
    assert.ok(run({ 'seo-specialist': 0 }).length >= 1);
  });

test('claude CLI runs in a clean dir, not where CLAUDE.md is', async () => {
  const { claudeCwd, spawnClaude } = await import('./lib/claude-spawn.mjs');
  const os = await import('node:os');
  const caller = fs.mkdtempSync(path.join(os.tmpdir(), 'caller-'));
  fs.writeFileSync(path.join(caller, 'CLAUDE.md'), 'brand: PLANTED\n');
  const old = process.cwd();
  process.chdir(caller);
  try {
    let seen;
    const fake = (cmd, args, o) => {
      seen = o.cwd;
      assert.deepEqual(fs.readdirSync(seen), []);
      return { on() {} };
    };
    spawnClaude(['-p', '--model', 'claude-sonnet-5-6'], {}, fake);
    assert.notEqual(fs.realpathSync(seen), fs.realpathSync(caller));
    assert.equal(fs.existsSync(path.join(seen, 'CLAUDE.md')), false);
    assert.equal(fs.realpathSync(claudeCwd({ repo: true }).dir),
      fs.realpathSync(caller));
  } finally { process.chdir(old); }
  for (const f of ['tools/lib/claude-ask.mjs', 'tools/claude-seat.mjs']) {
    assert.doesNotMatch(fs.readFileSync(path.join(ROOT, f), 'utf8'),
      /spawn\("claude"/, `${f} starts claude directly`);
  }
});
