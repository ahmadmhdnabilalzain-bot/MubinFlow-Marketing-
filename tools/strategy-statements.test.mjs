// The strategy statements step (LEDGER 4ih, 4lc): a scripted strategist
// seat answers; the code files only a set that knows the family, and
// sends a refused set back with the reasons, up to three times.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { strategyStatements } from './lib/strategy-statements.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'strategy-st-'));
const put = (n, t) => { const f = path.join(dir, n);
  fs.writeFileSync(f, t); return f; };
const NAMES = ['MubinFlow - Marketing (live)',
  'MubinFlow - Insurance Brokers (live)', 'MubinFlow - Legal (coming soon)'];
const brief = put('b.md', '# Brief\n\nsnapshot: ' + JSON.stringify({
  serviceLines: NAMES }) + '\n\ncurrent website, looked: [{"what":"old"}]');
const facts = put('f.md', 'Facts.');
const old = put('old.md', 'You approve every piece before it is used.');
const gates = await import('../packages/marketing/src/marketing/index.ts');

const GOOD = ['S1 FAMILY: MubinFlow - Marketing and MubinFlow - Insurance '
  + 'Brokers are live; MubinFlow - Legal is coming soon.',
'S2 BUYER, MubinFlow - Marketing: owners.',
'S3 BUYER, MubinFlow - Insurance Brokers: brokers.',
...[4, 5, 6, 7, 8, 9, 10].map((n) => `S${n} FAMILY-WIDE ${n}: a point.`)];
const seat = (answers) => { let n = 0; const prompts = [];
  return { id: 's', model: 'm', prompts, async ask(a) {
    prompts.push(a.prompt);
    return { text: JSON.stringify({ statements: answers[n++] }),
      costUsd: 0.1 }; } }; };
const run = (s, name) => strategyStatements({ brief, facts,
  out: path.join(dir, name), oldCopy: old }, s, gates, {
  // the creative director takes the set it is given
  ask: async () => ({ text: '{"settled":true,"words":"I draw from it."}',
    costUsd: 0 }) });

test('files a set that knows the family, and says where', async () => {
  const r = await run(seat([GOOD]), 'ok');
  assert.equal(r.ok, true);
  const md = fs.readFileSync(r.file, 'utf8');
  assert.match(md, /^S1 FAMILY: MubinFlow - Marketing/m);
  assert.equal(r.record.attempts.length, 1);
});

test('the strategist is given no current website section', async () => {
  const s = seat([GOOD]);
  await run(s, 'nosite');
  assert.doesNotMatch(s.prompts[0], /current website/);
  assert.match(s.prompts[0], /read for facts only/);
});

test('S1 on one product goes back with the reason, then passes',
  async () => {
    const bad = [...GOOD];
    bad[0] = 'S1 WHAT: MubinFlow - Marketing is a marketing service.';
    const s = seat([bad, GOOD]);
    const r = await run(s, 'retry');
    assert.equal(r.ok, true);
    assert.equal(r.record.attempts.length, 2);
    assert.match(r.record.attempts[0].problems[0], /S1 names MubinFlow - M/);
    assert.match(s.prompts[1], /refused by the code: S1 names/);
  });

test('three refused sets file nothing', async () => {
  const bad = [...GOOD];
  bad[2] = 'S3 BUYER: brokers.';
  const r = await run(seat([bad, bad, bad]), 'three');
  assert.equal(r.ok, false);
  assert.equal(r.record.attempts.length, 3);
  assert.equal(fs.existsSync(path.join(dir, 'three', 'plain-statements.md')),
    false);
});

test('a statement that quotes the old site is refused', async () => {
  const q = [...GOOD];
  q[5] = 'S6 PROOF: Owners like that you approve every piece before it '
    + 'is used.';
  const r = await run(seat([q, GOOD]), 'quote');
  assert.match(r.record.attempts[0].problems.join(' '),
    /S6 quotes the current site/);
  assert.equal(r.ok, true);
});

test('fewer than ten or a wrong opening is refused',
  async () => {
    const r = await run(seat([GOOD.slice(0, 6), [...GOOD.slice(0, 9),
      'S99 x y'], GOOD]), 'shape');
    assert.match(r.record.attempts[0].problems[0], /at least 10/);
    assert.match(r.record.attempts[1].problems.join(' '),
      /does not open "S10/);
  });
