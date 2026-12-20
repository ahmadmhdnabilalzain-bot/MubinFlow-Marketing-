process.env.MF_USAGE_SERVICE ??= 'website';
// Reintake (LEDGER 4pr): a client who confirmed the list may change it
// before work starts; the order takes the new signed intake, keeps the
// old one as superseded and logs it; after a step it is refused.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { signedIntake } from './lib/intake-testkit.mjs';
import { listHash } from './lib/intake-gate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tool = path.join(root, 'tools/visual-flow.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vreintake-'));
const put = (name, v) => {
  const f = path.join(dir, name);
  fs.writeFileSync(f, JSON.stringify(v));
  return f;
};
const flow = (...a) => spawnSync('node', [tool, ...a], { encoding: 'utf8' });
const AT = '2026-12-16T09:00:00.000Z';
const list2 = ['1 landing page', 'English and Arabic', 'WhatsApp link',
  'A second page'];
const wider = () => signedIntake({ benchmarks: [
  { url: 'https://example.com/', like: 'calm layout' },
  { url: 'https://horizonx.so/', like: 'bold type' }],
deliverables: { list: list2, sha256: listHash(list2),
  confirmedSha256: listHash(list2), confirmedAt: AT } });
const open = (name, signed) => {
  const f = path.join(dir, `${name}.json`);
  const r = flow('init', f, '--intake', put(`${name}-old.json`, signed),
    '--client', 'demo-bakery', '--order-id', 'o-1');
  assert.equal(r.status, 0, r.stdout);
  return f;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

test('a new signed intake replaces the old; the old is kept', () => {
  const f = open('a', signedIntake());
  const oldFile = read(f).intake.file;
  assert.equal(read(f).benchmarks.length, 1);
  const r = flow('reintake', f, '--intake', put('a-new.json', wider()));
  assert.equal(r.status, 0, r.stdout);
  const o = read(f);
  assert.equal(o.intake.file, path.join(dir, 'a-new.json'));
  assert.equal(o.benchmarks.length, 2);
  assert.equal(o.intakeHistory.length, 1);
  assert.equal(o.intakeHistory[0].superseded, oldFile);
  assert.ok(fs.existsSync(o.intakeHistory[0].kept), 'old intake kept');
  assert.match(o.intakeHistory[0].kept, /superseded-intakes/);
  assert.deepEqual(read(oldFile), signedIntake());
});

test('refused once a step is recorded beyond init', () => {
  const f = open('b', signedIntake());
  const o = read(f);
  o.records.push({ artifact: 'council-record', kind: 'draft' });
  fs.writeFileSync(f, JSON.stringify(o));
  const r = flow('reintake', f, '--intake', put('b-new.json', wider()));
  assert.equal(r.status, 1);
  assert.match(r.stdout, /already recorded beyond init/);
  assert.equal(read(f).intake.file, o.intake.file);
  assert.equal(read(f).intakeHistory, undefined);
});

test('the new intake is checked as init checks it', () => {
  const f = open('c', signedIntake());
  const bad = wider();
  bad.deliverables.confirmedAt = undefined;
  const r = flow('reintake', f, '--intake', put('c-new.json', bad));
  assert.equal(r.status, 1);
  assert.match(r.stdout, /signed intake: the client has not confirmed/);
  assert.equal(read(f).intakeHistory, undefined);
});

test('refused for another order, a stand-in order, or no file', () => {
  const f = open('d', signedIntake());
  const other = flow('reintake', f, '--intake',
    put('d-new.json', signedIntake({ order: 'o-2' })));
  assert.match(other.stdout, /another client or order/);
  assert.match(flow('reintake', f).stdout, /needs --intake/);
  const s = path.join(dir, 'own.json');
  flow('init', s, '--job', 'agency-only', '--stand-in-brief',
    put('brief.json', { a: 1 }), '--sector', 'consultancy');
  const r = flow('reintake', s, '--intake', put('e-new.json', wider()));
  assert.match(r.stdout, /only an order opened on a signed intake/);
});

test('init refuses a signed intake of another client or order', () => {
  const f = path.join(dir, 'mismatch.json');
  const go = (signed, client, id) => flow('init', f, '--intake',
    put('m.json', signed), '--client', client, '--order-id', id);
  const wrong = go(signedIntake(), 'other-client', 'o-1');
  assert.equal(wrong.status, 1);
  assert.match(wrong.stdout, /REFUSED signed intake is for client/);
  assert.ok(!fs.existsSync(f), 'no order written');
  const order = go(signedIntake(), 'demo-bakery', 'o-9');
  assert.match(order.stdout, /REFUSED signed intake is for order o-1/);
  assert.equal(go(signedIntake(), 'demo-bakery', 'o-1').status, 0);
});
