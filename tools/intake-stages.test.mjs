// The staged questions of every service and what the gates ask of a
// signed intake (LEDGER 4pj): a question set for every service, the
// required answers (the sector among them), reference sites or a
// picked style direction, the assets flag, and the deliverable list the
// client confirmed; and the client's benchmarks and the assets plan.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { intakeSet, listHash, requiredFields, signedIntakeProblems }
  from './lib/intake-gate.mjs';
import { confirmedList, signedIntake } from './lib/intake-testkit.mjs';
import { assetPlan } from './lib/assets-plan.mjs';
import { benchmarkOut, benchmarkRecords, captureBenchmarks, intakeFields,
  withClientBenchmarks } from './lib/client-benchmarks.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const SKIP = ['always', 'agency-only', 'standalone'];
const services = JSON.parse(fs.readFileSync(path.join(root, 'org',
  'services.json'), 'utf8')).services.map((s) => s.id)
  .filter((id) => !SKIP.includes(id));
const AT = '2026-12-18T09:00:00.000Z';

/** A signed intake of any service, answering every required question. */
function signedFor(service, change = {}) {
  const set = intakeSet(service);
  const need = requiredFields(set, 'food-drink');
  const floor = Object.fromEntries(need.map((f) => [f,
    { value: f === 'site' ? 'none' : `answer ${f}`, at: AT }]));
  const base = signedIntake({ service, floor, ...change });
  if (!set.needs.brandSource) delete base.brandSource;
  return base;
}
const problems = (s) => signedIntakeProblems(s).join('|');

test('every service has a question set of five stages', () => {
  for (const id of services) {
    const set = intakeSet(id);
    assert.ok(set, `no question set for ${id}`);
    assert.equal(set.stages.length, 5, id);
    assert.equal(set.guardrails.directions.length, 3, id);
    assert.ok(!requiredFields(set).includes('sector'), `${id}: sector`);
  }
  assert.equal(intakeSet('no-such-service'), null);
});

test('a signed intake of each service stands, and one sample '
  + 'breaks per gate', () => {
  for (const id of services) {
    assert.deepEqual(signedIntakeProblems(signedFor(id)), [], id);
    for (const f of requiredFields(intakeSet(id))) {
      const s = signedFor(id);
      delete s.floor[f];
      assert.match(problems(s), new RegExp(`answer not given: ${f}`),
        `${id} ${f}`);
    }
  }
});

test('the sector comes from the intake\'s own record, not the set', () => {
  for (const id of services) {
    const s = signedFor(id);
    delete s.sector;
    assert.match(problems(s), /sector/, id);
  }
});

test('no reference sites needs a picked style direction', () => {
  const dirs = intakeSet('website').guardrails.directions.map((d) => d.id);
  const none = { benchmarks: [] };
  assert.match(problems(signedFor('website', none)),
    /no reference sites and no style direction/);
  assert.deepEqual(signedIntakeProblems(signedFor('website',
    { ...none, directionPicked: dirs[0] })), []);
  assert.match(problems(signedFor('website', { ...none,
    directionPicked: 'made-up' })), /no reference sites/);
});

test('the assets flag must be recorded for copy, photos and logo', () => {
  const miss = (assetsMissing) => problems(signedFor('website',
    { assetsMissing }));
  assert.match(miss(undefined), /assetsMissing is not recorded/);
  assert.match(miss({ copy: true, photos: false }),
    /assetsMissing is not recorded/);
  assert.match(miss({ copy: 'yes', photos: false, logo: false }),
    /assetsMissing is not recorded/);
  assert.deepEqual(signedIntakeProblems(signedFor('website',
    { assetsMissing: { copy: true, photos: true, logo: true } })), []);
});

test('the deliverable list must be confirmed as it now stands', () => {
  const d = confirmedList(AT);
  const with_ = (deliverables) => problems(signedFor('website',
    { deliverables }));
  assert.match(with_(undefined), /no deliverable list/);
  assert.match(with_({ list: d.list, sha256: d.sha256 }),
    /has not confirmed the current deliverable list/);
  const changed = { ...d, list: [...d.list, 'A free logo'] };
  assert.match(with_(changed), /does not match its hash/);
  const reshaped = { ...changed, sha256: listHash(changed.list) };
  assert.match(with_(reshaped), /has not confirmed the current/);
  assert.equal(with_(d), '');
});

test('a service with no set, or the wrong shape, is refused', () => {
  assert.match(problems(signedFor('website', { service: 'nothing' })),
    /no question set for service nothing/);
});

test('the client\'s benchmarks are kept with the order', () => {
  const s = signedFor('website', { benchmarks: [
    { url: 'https://a.example/', like: 'big photos' },
    { url: 'https://b.example/', like: 'clear prices' }],
  assetsMissing: { copy: true, photos: false, logo: false } });
  const f = intakeFields(s);
  assert.deepEqual(f.benchmarks.map((b) => [b.id, b.url, b.like]), [
    ['b1', 'https://a.example/', 'big photos'],
    ['b2', 'https://b.example/', 'clear prices']]);
  assert.deepEqual(f.assetsMissing, { copy: true, photos: false,
    logo: false });
  assert.deepEqual(intakeFields(undefined).benchmarks, []);
});

test('a handle stays a handle: no page, no made-up address', () => {
  const s = signedFor('organic-social', { benchmarks: [
    { handle: '@pulse.studio', platform: 'instagram', like: 'real' },
    { url: 'https://a.example/', like: 'calm' }] });
  assert.deepEqual(signedIntakeProblems(s), []);
  const recs = benchmarkRecords(s);
  assert.equal(recs[0].url, undefined);
  assert.equal(recs[0].handle, '@pulse.studio');
  assert.equal(recs[0].dir, null);
  const tmp = fs.realpathSync(os.tmpdir());
  const clone = fs.mkdtempSync(path.join(tmp, 'refs-'));
  const seen = [];
  const r = captureBenchmarks(recs, { refDir: clone,
    run: (a) => { seen.push(a); return 0; } });
  assert.equal(seen.length, 1);
  assert.equal(r.results[0].kept, 'handle');
  assert.equal(r.ok, true);
  const bad = (b) => problems(signedFor('website', { benchmarks: [b] }));
  assert.match(bad({ handle: '@x', like: 'y' }), /a reference is a web/);
  assert.match(bad({ handle: '@x', url: 'https://x.example/',
    platform: 'instagram', like: 'y' }), /a reference is a web/);
  assert.match(bad({ handle: 'x', platform: 'instagram', like: 'y' }),
    /a reference is a web/);
});

test('captures go into the private references clone, never here', () => {
  const rec = benchmarkRecords(signedFor('website'))[0];
  const clone = fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),
    'refs-'));
  assert.ok(benchmarkOut(clone, rec).startsWith(clone));
  assert.throws(() => benchmarkOut(path.join(root, 'lab', 'x'), rec),
    /private references repository/);
  assert.throws(() => benchmarkOut(clone, { ...rec, dir: '../out' }),
    /private references repository/);
  const seen = [];
  const ok = captureBenchmarks([rec], { refDir: clone,
    run: (args) => { seen.push(args); return 0; } });
  assert.equal(ok.ok, true);
  assert.ok(seen[0].includes('tools/capture.mjs'.split('/').join(path.sep))
    || seen[0].some((a) => a.endsWith('capture.mjs')));
  assert.equal(seen[0][seen[0].indexOf(rec.url) + 1], '--out');
  const bad = captureBenchmarks([rec], { refDir: clone, run: () => 3 });
  assert.equal(bad.ok, false);
  assert.match(bad.results[0].error, /capture exited 3/);
});

test('client benchmarks sit beside the floor and never change it', () => {
  const floor = { pictures: ['p1', 'p2'], sector: 'food-drink' };
  const order = { benchmarks: benchmarkRecords(signedFor('website')) };
  const r = withClientBenchmarks(floor, order);
  assert.deepEqual({ pictures: r.pictures, sector: r.sector }, floor);
  assert.equal(r.client[0].floor, false);
  assert.deepEqual(withClientBenchmarks(floor, {}).client, []);
  for (const f of ['floor-gate.mjs', 'floor-median.mjs', 'floor-run.mjs',
    'floor-cli.mjs', 'visual-floor-cli.mjs', 'reference-index.mjs']) {
    const src = fs.readFileSync(path.join(root, 'tools', 'lib', f), 'utf8');
    assert.doesNotMatch(src, /benchmarks/, `${f} reads client benchmarks`);
  }
});

test('missing assets lead to placeholders, pictures by the plan', () => {
  assert.deepEqual(assetPlan({ copy: false, photos: false, logo: false }),
    []);
  const none = { copy: true, photos: true, logo: true };
  const got = (model) => assetPlan(none, model)
    .map((x) => [x.kind, x.model, x.mark]);
  for (const model of ['nano_banana_3', 'flux_3_1', 'muse_image_2']) {
    assert.deepEqual(got(model), [['copy', null, true],
      ['photos', model, true], ['logo', null, false]]);
  }
  // until the plan chooses, no model is named for it
  assert.equal(got()[1][1], null);
  assert.throws(() => assetPlan(none, 'z-image'), /not an allowed/);
  assert.throws(() => assetPlan({ copy: true }), /not recorded/);
  assert.throws(() => assetPlan(undefined), /not recorded/);
});

test('the order opened from a signed intake keeps the client\'s sites '
  + 'and the assets flag, and only a website intake opens it', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'istages-'));
  const flow = (...a) => spawnSync('node', [path.join(root, 'tools',
    'visual-flow.mjs'), ...a], { encoding: 'utf8' });
  const put = (name, v) => {
    const f = path.join(dir, name);
    fs.writeFileSync(f, JSON.stringify(v));
    return f;
  };
  const s = signedFor('website', { benchmarks: [
    { url: 'https://a.example/', like: 'big photos' }],
  assetsMissing: { copy: true, photos: true, logo: false } });
  const order = path.join(dir, 'o.json');
  const r = flow('init', order, '--intake', put('i.json', s));
  assert.equal(r.status, 0, r.stdout);
  const o = JSON.parse(fs.readFileSync(order, 'utf8'));
  assert.deepEqual(o.benchmarks.map((b) => b.url), ['https://a.example/']);
  assert.deepEqual(o.assetsMissing, { copy: true, photos: true,
    logo: false });
  const social = flow('init', path.join(dir, 'p.json'), '--intake',
    put('s.json', signedFor('organic-social')));
  assert.equal(social.status, 1);
  assert.match(social.stdout, /the visual flow builds websites/);
});

test('a permit is required only of the sectors the set names', () => {
  const set = intakeSet('website');
  // the trade licence is required of every client (5dq)
  assert.ok(requiredFields(set, 'software').includes('licence'));
  assert.ok(!requiredFields(set, 'software').includes('permits'));
  assert.ok(requiredFields(set, 'health').includes('permits'));
  const s = signedFor('website', { sector: 'software' });
  delete s.floor.permits;
  assert.ok(!problems(s).includes('permits'), problems(s));
  const h = signedFor('website', { sector: 'health' });
  delete h.floor.permits;
  assert.match(problems(h), /answer not given: permits/);
});
