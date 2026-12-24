// Review fixes (4yr, 4rb, 4ua): a filed record with no model is a fault,
// not a crash; a near-namesake is not the seat's model; "small" is never
// excused by a part's name when the subject is the client or its work;
// a retried judge gives the same answer, reworded; every judge call is
// marked a review; the footer names a review's model. Nothing paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tempDir } from './lib/cards-test-kit.mjs';
import path from 'node:path';
import { inOrder, read, session } from './lib/make-testkit.mjs';
import { scriptedAsk } from './lib/concept-testkit.mjs';
import {
  good, keptOf, make, prepare, versioned,
} from './lib/concept-flow-kit.mjs';
import { servedAs } from './lib/claude-ask.mjs';
import { seatRecordHolds } from './lib/past-seats.mjs';
import { benchProblems, MODEL } from './lib/concept-bench.mjs';
import { judgeProblems } from './lib/concept-distinct-judge.mjs';
import { copyAmbitionFaults, sizeFaults } from './lib/ambition-gate.mjs';
import { judgementProblems } from './media-review.mjs';
import { RuleBreach } from './lib/model-door.mjs';
import { askAgain } from './lib/ask-again.mjs';
import { gatedCommand, withUsage, writeCap } from './lib/usage.mjs';
import { useTestPool } from './lib/clean-testkit.mjs';

useTestPool();

process.env.MAKE_TEST_UNCHECKED = '1';

test('a filed record with no model is a fault, never a crash', () => {
  for (const file of ['{}', '{"model":null}', '{"model":7}']) {
    const b = benchProblems('b', () => file);
    assert.ok(b.some((f) => /was not judged by/.test(f)), b.join('\n'));
    const j = judgeProblems('r', () => file, []);
    assert.ok(j.some((f) => /was not made by/.test(f)), j.join('\n'));
  }
  for (const m of [undefined, null, '', 7]) {
    assert.equal(seatRecordHolds(m, 'creative-director', MODEL), false);
  }
});

test('a near-namesake is not the model; a dated release or a window '
  + 'suffix is', () => {
  const want = 'claude-opus-5-6';
  for (const m of [`${want}x`, `${want}-mini`, `${want}-2026`,
    'claude-opus-5-7-mini', `${want}[1m]-mini`]) {
    assert.equal(servedAs(want, [m]), undefined, m);
    assert.equal(seatRecordHolds(m, 'creative-director', want), false, m);
  }
  for (const m of [want, `${want}-20261101`, `${want}[1m]`,
    `${want}-20261101[1m]`, 'claude-opus-5-7', 'claude-opus-6']) {
    assert.equal(servedAs(want, [m]), m);
    assert.equal(seatRecordHolds(m, 'creative-director', want), true, m);
  }
  assert.equal(servedAs(`${want}[1m]`, [want]), want);
  const past = 'claude-haiku-4-5-20251001';
  assert.equal(servedAs(past, [past]), past);
});

test('a part\'s name never excuses a small client', () => {
  for (const t of ['The client is a small label.',
    'The company is a small figure in the market.',
    'The brand is a small screen-printing outfit.',
    'It is a small step for them.', 'The firm is a small icon maker.',
    'The mark is a small screen-printing outfit.']) {
    assert.notDeepEqual(copyAmbitionFaults(t), [], t);
    assert.notDeepEqual(sizeFaults(t, 'the review'), [], t);
  }
  for (const t of ['a small label under the picture', 'small icons',
    'the Live mark is a small dot with light words.',
    'The caption is small grey type.', '- **The mark** is a small dot.',
    'The badge is a tiny soft mark.',
    'The label under the picture is a small caption.',
    'Note: the arrow is a small icon.']) {
    assert.deepEqual(copyAmbitionFaults(t), [], t);
  }
});

test('a review\'s model is read from the last Model line', () => {
  const rec = { artifact: 'a', role: 'creative-director',
    reviewFile: 'r.md' };
  const foot = (m) => `\n---\n\nModel: ${m}\nCost: USD 0.1\n`;
  const body = (m) => `The footer reads:\nModel: ${m}\n`;
  assert.deepEqual(judgementProblems(rec, () => body('the-hero')
    + foot(MODEL)), []);
  assert.equal(judgementProblems(rec, () => body(MODEL)
    + foot('claude-haiku-5-5')).length, 1);
});

test('a breach carries the answer it refused', async () => {
  const root = tempDir('fix-1-');
  const dir = path.join(root, 'internal', 'INT-fix-1');
  fs.mkdirSync(dir, { recursive: true });
  writeCap(dir, 1);
  const call = () => withUsage({ job: 'INT-fix-1', step: 'make', root,
    role: 'creative-director', service: 'seo-geo' }, () => gatedCommand(
    { provider: 'anthropic', model: MODEL, estimateUsd: 0.3 },
    async () => ({ text: 'VERDICT: approved\nSCORE: 95/100\n'
      + 'A simple site for a small '
      + 'bakery.', costUsd: 0.01, model: MODEL, requestId: 'r',
    units: { tokensIn: 1, tokensOut: 1 } })));
  await assert.rejects(call, (e) => e instanceof RuleBreach
    && /^VERDICT: approved\nSCORE: 95\/100\nA simple/.test(e.text));
});

const breach = (text) => new RuleBreach('creative-director',
  ['banned: "a phrase"'], text);

test('the retry is the same review: it is given the first answer',
  async () => {
    const tasks = [];
    const r = await askAgain(async (task) => {
      tasks.push(task);
      if (tasks.length === 1) throw breach('VERDICT: approved\nSCORE: 95/100\n'
      + 'FIRST-1');
      return { text: 'VERDICT: approved\nSCORE: 95/100\nReworded.' };
    }, 'THE TASK');
    assert.match(r.text, /Reworded/);
    assert.ok(tasks[1].startsWith('THE TASK'));
    assert.match(tasks[1], /FIRST-1[\s\S]*a phrase[\s\S]*same verdict/);
  });

test('a retry with another verdict, or with no first answer, is refused',
  async () => {
    let n = 0;
    await assert.rejects(() => askAgain(async () => {
      n += 1;
      if (n === 1) throw breach('VERDICT: changes-asked\nFix it.');
      return { text: 'VERDICT: approved\nSCORE: 95/100\nFine.' };
    }, 't'), /verdict/);
    let calls = 0;
    await assert.rejects(() => askAgain(async () => {
      calls += 1;
      throw breach();
    }, 't'), RuleBreach);
    assert.equal(calls, 1, 'no second blind answer is bought');
  });

/** A maker that submits. */
const submit = (input) => session(async (r) => {
  await r.dispatch('artifact_submit', input());
  r.emit({ kind: 'message', text: 'Submitted for review.' });
});

const KINDS = { bench: /^Ten landing-page/, distinct: /^\[DATA concept/,
  independent: /^Read the five/, fresh: /^Below are the first screens/,
  review: /./ };
const kindOf = (t) => Object.keys(KINDS).find((k) => KINDS[k].test(t));
const WIRED = /^\[THE CLIENT|^Apply every|^My website|^The client's/;

/** The judge calls of a real `make` with the director-led path and a
 * fresh-eyes reader; `breaking`: these kinds break a rule once. */
async function judged(name, breaking = []) {
  const w = await prepare(name);
  const o = read(w.file);
  o.freshEyes = { sector: ['software'], offer: ['system'] };
  fs.writeFileSync(w.file, `${JSON.stringify(o, null, 2)}\n`);
  const kept = await keptOf();
  const inner = scriptedAsk(['approved']);
  const seen = [];
  const left = new Set(breaking);
  const fine = JSON.stringify(Object.fromEntries(kept.slice(0, 5).map((c) =>
    [c.id, { sector: 'Software', offer: 'business systems' }])));
  const ask = async (q) => {
    if (WIRED.test(q.task)) return inner.ask(q);
    const kind = kindOf(q.task);
    seen.push({ kind, step: q.step, task: q.task });
    const r = kind === 'fresh' ? { text: fine, costUsd: 0.01, model: MODEL }
      : await inner.ask(q);
    if (left.delete(kind)) throw breach(r.text);
    return r;
  };
  const file = path.join(w.dir, 'wire.json');
  fs.writeFileSync(file, JSON.stringify({ directorLed: true,
    barRetries: 0, independentSeat: 'marketing-strategist' }));
  process.env.MF_CONCEPT_WIRE_FILE = file;
  try {
    const r = await make(w, {}, inOrder(submit(versioned(good(w, kept)))),
      ask);
    return { r, seen };
  } finally { delete process.env.MF_CONCEPT_WIRE_FILE; }
}

test('every judge of the concept is asked as a review', async () => {
  const { r, seen } = await judged('fix-marks');
  assert.equal(r.code, 0, r.out);
  for (const k of Object.keys(KINDS)) {
    const of = seen.filter((s) => s.kind === k);
    assert.ok(of.length > 0, `${k} was not asked`);
    assert.ok(of.every((s) => s.step === 'review'), `${k} not marked`);
  }
});

test('bench, fresh eyes and review are asked once more on a breach',
  async () => {
    const { r, seen } = await judged('fix-retry',
      ['bench', 'fresh', 'review']);
    assert.equal(r.code, 0, r.out);
    for (const k of ['bench', 'fresh', 'review']) {
      const of = seen.filter((s) => s.kind === k);
      assert.equal(of.length, 2, k);
      assert.match(of[1].task, /same verdict/);
    }
  });
