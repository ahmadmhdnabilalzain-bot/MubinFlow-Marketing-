// Client memory reaches the real order code (owner rules 4vc, 4vy): the
// order flow sets the client record, delivery files the pieces, results
// read attach, the agents read the history, the gate refuses a repeat,
// and the month's report must state the bar. Free; a fixture client.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { reportBarProblems } from './lib/visual-flow-filing.mjs';
import { fileDelivered, fileResults, websitePiece }
  from './lib/client-memory-hooks.mjs';
import { fixtureClient } from './lib/client-fixture.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cm-wire-'));
const put = (n, v) => {
  const f = path.join(dir, n);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, typeof v === 'string' ? v : JSON.stringify(v));
  return f;
};

test('the order flow opens every client order with a client record', () => {
  const brief = put('b.md', '# a brief for our own site');
  const file = path.join(dir, 'orders', 'o-1', 'order.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const r = spawnSync('node', ['tools/visual-flow.mjs', 'init', file,
    '--job', 'agency-only', '--stand-in-brief', brief, '--sector',
    'consultancy', '--client', 'fixture-co'], { cwd: root,
    encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout);
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  assert.equal(order.clientRecord.dir, path.join(dir, 'orders',
    'client-memory', 'fixture-co'));
});

const run = spawnSync(process.execPath, ['--import', 'tsx',
  'tools/lib/client-memory-seams-cases.mjs'], { cwd: root,
  encoding: 'utf8' });
const got = run.status === 0 ? JSON.parse(run.stdout.trim().split('\n')
  .at(-1)) : null;

test('the social cases ran', () => { assert.equal(run.status, 0,
  run.stderr); });
test('delivery files each piece with its picture hash', () => {
  assert.equal(got.order1.ok, true);
  assert.deepEqual(got.order1.filed, ['o1/p1']);
  assert.equal(got.order1.hashed, true);
  assert.equal(got.order1.newClient, true);
});
test('results read attach to the piece; writer and seat read history',
  () => {
    assert.equal(got.order2.ok, true);
    assert.equal(got.order2.resultsAttached, true);
    assert.equal(got.order2.writerReadHistory, true);
    assert.equal(got.order2.seatReadHistory, true);
  });
test('a repeated idea goes back to the writer with the piece named', () => {
  assert.equal(got.order2.repairs, 1);
  assert.match(got.order2.why,
    /client memory: concept o2\/p1: the same big idea as the earlier/);
  assert.match(got.order2.why, /o1\/p1/);
});
test('a writer that keeps repeating is refused', () => {
  assert.equal(got.order3.ok, false);
  assert.match(got.order3.message, /repeats the client's earlier work/);
});
test('a near-identical picture is refused', () => {
  assert.equal(got.order4.ok, false);
  assert.match(got.order4.message, /picture p1\.png is near-identical/);
});

test('an approved website concept is filed as a delivered piece', () => {
  const concept = { id: 'c2', status: 'approved', headline: 'Built to last',
    distinct: { name: 'n', idea: 'a house of stone', story: 's',
      structure: 'long-scroll-story', visualWorld: 'architectural',
      heroDevice: 'scroll-scene', paletteFamily: 'earthy' } };
  const doc = put('o/docs/c.json', { body: { landingConcepts: [concept] } });
  const order = { orderId: 'o-9', records: [{ artifact: 'website-concept',
    // an order files its documents from the repository root
    files: [path.relative(root, doc)] }],
  picks: [{ pick: 'c2' }] };
  const w = websitePiece(order, '2026-12-21');
  assert.equal(w.piece.hook, 'Built to last');
  const d = path.join(dir, 'rec');
  assert.deepEqual(fileDelivered(d, [w.piece]), ['o-9/website-c2']);
  assert.deepEqual(fileDelivered(d, [w.piece]), []);
  assert.match(websitePiece({ records: [] }).why, /no picked/);
});

test('results rows for no piece are listed, never guessed at', () => {
  const { dir: d } = fixtureClient();
  const r = fileResults(d, [{ adId: 'p1', impressions: 100, clicks: 5 },
    { adId: 'zzz', impressions: 100, clicks: 5 }], '2026-10');
  assert.deepEqual(r, { attached: ['p1'], unmatched: ['zzz'] });
});

test('the month\'s report must state the bar', () => {
  const { dir: d } = fixtureClient();
  fileResults(d, [{ adId: 'p1', impressions: 1000, clicks: 30 }],
    '2026-10');
  const order = { clientRecord: { dir: d, reportPeriod: '2026-10' } };
  const bad = reportBarProblems(order, 'client-report', 'A good month.');
  assert.match(bad.join(), /does not state the bar for instagram ctr/);
  const ok = reportBarProblems(order, 'client-report', { body: 'instagram '
    + 'ctr rose and beaten last period; instagram cpc: no earlier figure' });
  assert.deepEqual(ok.filter((x) => /ctr/.test(x)), []);
  assert.deepEqual(reportBarProblems(order, 'brand-note', 'x'), []);
  assert.deepEqual(reportBarProblems({}, 'client-report', 'x'), []);
});

test('the real social wiring turns client memory on for every order', () => {
  const src = fs.readFileSync(path.join(root,
    'tools/lib/social-order-wiring.mjs'), 'utf8');
  assert.match(src, /memory: memory !== false/);
  const off = fs.readFileSync(path.join(root,
    'tools/lib/social-order-seams.mjs'), 'utf8');
  assert.match(off, /memory = false/);
});
