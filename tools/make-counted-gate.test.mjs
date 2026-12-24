// am-13 at the make gate: a client brief made or revised with a counted
// line (service lines or hero stock) is sent back to its maker with a
// fault asking the client for the names. The rule is not in the
// contract schema (it replays signed briefs); the same cases that
// once ran there run here, as strong.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { needsOf } from './visual-flow.mjs';
import { briefFaults } from './lib/make-facts.mjs';
import {
  briefInput, inOrder, openOrder, read, readText, says, signs, submits,
  workdir, write, writesRead,
} from './lib/make-testkit.mjs';

// These tests stand in a maker that submits faults unchecked, to prove the
// host's own gates still judge it (am-40: a real one checks first).
process.env.MAKE_TEST_UNCHECKED = '1';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const NAME = { 'name-ar': 'مخبز الصباح' };
const COUNTED = 'Six sector products (coming soon)';
const ROW = { product: '3 packages', inStock: false,
  source: 'the store\'s stock sheet', date: '2026-12-10' };
const body = (lines, stock) => ({ snapshot: { serviceLines: lines },
  offerAndSalesProcess: { heroStock: stock ?? { notApplicable: 'x' } } });

async function run(cmd, file, artifact, opts, ses) {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try {
    await makeDispatch(cmd, file, artifact, opts, { read, write, needsOf,
      agents, root, session: ses });
  } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
}

test('am-13: the gate refuses a counted service line, at the line', () => {
  const got = briefFaults('client-brief', body([COUNTED]));
  assert.equal(got.length, 1);
  assert.match(got[0], /serviceLines/);
  assert.match(got[0], /ask the client for the names/);
});

test('am-13: the gate refuses a counted hero stock line', () => {
  const got = briefFaults('client-brief', body(['Legal'], [ROW]));
  assert.equal(got.length, 1);
  assert.match(got[0], /heroStock "3 packages"/);
  assert.deepEqual(briefFaults('client-brief', body(['Legal'],
    [{ ...ROW, product: 'Silver package' }])), []);
});

test('am-13: the gate accepts the named list', () => {
  for (const l of ['Coming soon: Legal, F&B, Factories',
    'Legal (coming soon)']) {
    assert.deepEqual(briefFaults('client-brief', body([l])), [], l);
  }
});

test('am-13: only the client brief is held to it', () => {
  assert.deepEqual(briefFaults('assessment-website',
    body([COUNTED])), []);
});

test('am-13: make sends a counted brief back, then files the named',
  async () => {
    const w = workdir('counted');
    process.env.MF_JOBS_ROOT = w.jobs;
    const file = openOrder(w.dir, {}, { job: 'client' });
    const o = { 'job-number': w.job, ...NAME };
    await run('make', file, 'business-read', o, inOrder(
      writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\n'
      + 'Grounded.')));
    const mk = (line, v) => {
      const i = briefInput(read(file), 'for-review', v, []);
      i.document.body.snapshot.serviceLines = [line];
      return i;
    };
    const seen = [];
    const spy = (s) => ({ run: (r) => { seen.push(r.system + r.first);
      return s.run(r); } });
    const r = await run('make', file, 'client-brief', o, inOrder(
      spy(submits(mk(COUNTED, 1))),
      spy(submits(mk('Legal (coming soon)', 2))),
      signs('demo-bakery', 'client-brief', 'pass', 2)));
    assert.equal(r.code, 0, r.out);
    assert.match(seen[1], /counts a group without naming each one/);
    assert.match(seen[1], /ask the client for the names/);
  });

test('am-13: a counted brief that stays counted files nothing',
  async () => {
    const w = workdir('counted2');
    process.env.MF_JOBS_ROOT = w.jobs;
    const file = openOrder(w.dir, {}, { job: 'client' });
    const o = { 'job-number': w.job, ...NAME };
    await run('make', file, 'business-read', o, inOrder(
      writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\n'
      + 'Grounded.')));
    const mk = (v) => {
      const i = briefInput(read(file), 'for-review', v, []);
      i.document.body.snapshot.serviceLines = [COUNTED];
      return i;
    };
    const r = await run('make', file, 'client-brief', o, inOrder(
      submits(mk(1)), submits(mk(2))));
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, /make-out-of-step/);
    assert.match(r.out, /counts a group/);
    assert.ok(!read(file).records.some((x) =>
      x.artifact === 'client-brief'));
  });
