// tools/concept-gates.mjs: every gate of `make website-concept` on the
// order's last submission, no model call, no spend. am-25: a count of
// one kind of upload is judged by that kind (LEDGER 4pt).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { conceptFaults, lastSubmission } from './concept-gates.mjs';
import { fileGroups, producedFaults, uploadFactsText }
  from './lib/make-facts.mjs';
import { inOrder, read, write } from './lib/make-testkit.mjs';
import {
  good, keptOf, make, prepare, versioned,
} from './lib/concept-flow-kit.mjs';
import { makerSession, scriptedAsk } from './lib/concept-testkit.mjs';
import { judgeSet } from './lib/concept-distinct-judge.mjs';
import { conceptFingerprint } from './lib/step-loop.mjs';
import { useTestPool } from './lib/clean-testkit.mjs';

useTestPool();

register();
const m = await import('../packages/marketing/src/marketing/index.ts');
const at = '2026-12-16T09:00:00.000Z';
const NAMES = ['wordmark-dark.svg', 'wordmark-light.svg', 'favicon.svg',
  'favicon-32.png', 'app-icon.png', 'source.js',
  ...Array.from({ length: 8 }, (_, i) => `screens/0${i + 1}.webp`)];

/** An order whose signed intake holds the 14 files of am-25. */
function orderWith14() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'am25-'));
  const file = path.join(dir, 'intake.json');
  write(file, { uploads: NAMES.map((name) => ({ name, read: true,
    ref: `ref/${name}`, summary: 'a file', at })) });
  return { intake: { kind: 'chat', file } };
}

test('am-25: a count of one kind of upload is judged by that kind', () => {
  const order = orderWith14();
  const say = (s) => producedFaults(m, order, { note: s });
  assert.deepEqual(say('The client uploaded 14 files, eight supplied '
    + 'screenshots among them.'), []);
  assert.deepEqual(say('We have eight supplied screenshots.'), []);
  assert.deepEqual(say('The client sent fourteen files.'), []);
  assert.match(say('The client supplied twelve screenshots.').join(),
    /twelve screenshots/);
  assert.match(say('The client sent eight uploads.').join(), /eight uploads/);
});

test('am-25: the agents are told each group and its count', () => {
  const sends = NAMES.map((name) => ({ name, read: true }));
  const g = fileGroups(sends);
  assert.deepEqual(g.find((x) => x.label === '.webp files'),
    { label: '.webp files', count: 8 });
  assert.equal(g.find((x) => x.label === 'files in screens/').count, 8);
  assert.match(uploadFactsText(sends), /8 \.webp files; 8 files in screens/);
  assert.match(uploadFactsText(sends), /3 \.svg files/);
});

test('the last submission of a log is the one judged', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cg-'));
  const f = path.join(dir, 'log.jsonl');
  const ev = (n) => JSON.stringify({ kind: 'tool', name: 'artifact_submit',
    input: { document: { body: { n } } } });
  fs.writeFileSync(f, `${ev(1)}\n{"kind":"message"}\n${ev(2)}\n`);
  assert.deepEqual(lastSubmission(f), { n: 2 });
  assert.equal(lastSubmission(path.join(dir, 'none.jsonl')), undefined);
});

test('a stored submission that breaks a gate is faulted, a good one '
  + 'passes, with no model call', async () => {
  const w = await prepare('gates');
  const kept = await keptOf();
  const twist = (b) => {
    b.landingConcepts[0] = { ...b.landingConcepts[0],
      headline: 'Something quite else' };
    return b;
  };
  const again = versioned(good(w, kept, twist));
  const { ask } = scriptedAsk();
  // the start and the three gate revisions (4xx), each the same fault
  const r = await make(w, {}, inOrder(makerSession(again),
    makerSession(again), makerSession(again), makerSession(again)), ask);
  assert.equal(r.code, 1, r.out);
  const bad = await conceptFaults(w.file);
  assert.match(bad.join(), /headline is not the council's/);
  const log = path.join(w.dir, 'runs',
    'website-concept-creative-director-submit.jsonl');
  const clean = good(w, kept)();
  // the judge's file is of the five as they stand (LEDGER 4rf)
  const five = clean.document.body.landingConcepts.slice(0, 5);
  const rec = await judgeSet(five, async () => ({ text: '{"difference":9}',
    costUsd: 0.01 }));
  fs.writeFileSync(path.join(w.dir, 'docs', 'website-concept-distinct.json'),
    JSON.stringify({ ...rec, fingerprint: conceptFingerprint(five) }));
  fs.writeFileSync(log, `${JSON.stringify({ kind: 'tool', id: 1,
    name: 'artifact_submit', input: clean, accepted: true })}\n`);
  assert.deepEqual(await conceptFaults(w.file), []);
  const noted = structuredClone(clean);
  noted.document.body.note = 'The client sent 3 screenshots.';
  fs.appendFileSync(log, `${JSON.stringify({ kind: 'tool', id: 2,
    name: 'artifact_submit', input: noted, accepted: true })}\n`);
  assert.match((await conceptFaults(w.file)).join(), /3 screenshots/);
  assert.equal(read(w.file).records.filter((x) =>
    x.artifact === 'website-concept').length, 0, 'nothing is filed');
});

test('--council-run reaches councilOf when the order records none',
  async () => {
    const w = await prepare('flag');
    const kept = await keptOf();
    const again = versioned(good(w, kept));
    const { ask } = scriptedAsk();
    await make(w, {}, inOrder(makerSession(again),
      makerSession(again)), ask);
    const order = read(w.file);
    delete order.councilRun;
    const bare = path.join(w.dir, 'order-bare.json');
    write(bare, order);
    const log = path.join(w.dir, 'runs',
      'website-concept-creative-director-submit.jsonl');
    fs.mkdirSync(path.dirname(log), { recursive: true });
    fs.writeFileSync(log, `${JSON.stringify({ kind: 'tool', id: 1,
      name: 'artifact_submit', input: good(w, kept)(), accepted: true })}\n`);
    assert.match((await conceptFaults(bare)).join(), /no council run/);
    assert.deepEqual(await conceptFaults(bare,
      { 'council-run': w.run1 }), []);
  });
