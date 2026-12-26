import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mock, test } from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { legalChanges } from './lib/site-legal-offer.mjs';

const GONE = 'يحفظه Flow - Clinics و Flow - Brokers.';
const CUT = 'يحفظه و Flow - Brokers.';
const facts = { legal: { terms: { ar: GONE } }, live: ['Flow - Brokers'],
  products: [], offerWords: 'Brokerage work.' };
const seat = async ({ step, task }) => {
  if (step === 'talk-legal-read') {
    return JSON.stringify({ verdicts: JSON.parse(task).map(({ id }) =>
      ({ id, settled: true, words: 'It does what I asked.' })) });
  }
  return step.startsWith('legal-language') ? '{"changes":[]}'
    : JSON.stringify({ to: CUT });
};

test('a legal edit already confirmed is taken up again, not a crash',
  async () => {
    const ctx = { order: {}, seat,
      cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'legal-again-')) };
    const first = await legalChanges(ctx, facts);
    const again = await legalChanges(ctx, facts);
    assert.equal(again[0].to, first[0].to);
    assert.equal(ctx.order.talks.length, 1);
  });

const MENDED = 'يحفظه Flow - Brokers.';

/** A writer never content, so the edit goes up and is ruled against. The
 * order on file is what the last save left; `dies` kills that seat call. */
function quarrel() {
  let file = '{}';
  let calls = 0;
  const cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), 'legal-crash-'));
  const answer = ({ step, task }) => {
    if (step === 'talk-legal-read') {
      return JSON.stringify({ verdicts: JSON.parse(task).map(({ id }) =>
        ({ id, settled: false, words: 'Still not right.' })) });
    }
    if (step.startsWith('talk-rule')) return ruled('Name Brokers.', false);
    if (step.startsWith('talk-have')) return had('I have it.');
    if (step === 'talk-legal-check') {
      return JSON.stringify({ settled: true, words: 'Brokers is named.' });
    }
    if (step === 'talk-legal') {
      return JSON.stringify({ to: task.includes('Name Brokers.') ? MENDED
        : CUT });
    }
    return seat({ step, task });
  };
  const run = async (dies) => {
    const ctx = { order: JSON.parse(file), cacheDir };
    ctx.save = () => { file = JSON.stringify(ctx.order); };
    ctx.seat = async (q) => {
      calls += 1;
      if (calls === dies) throw new Error('the line dropped');
      return answer(q);
    };
    const rows = await legalChanges(ctx, facts);
    return { rows, talks: ctx.order.talks };
  };
  return { run, calls: () => calls };
}

const ends = ({ rows, talks }) => [rows[0].to,
  talks.map((t) => [t.state, t.stands, Boolean(t.acted)])];

test('a crash at any seat call is taken up again to the same end',
  async (t) => {
    // a ruled edit that broke comes back on the clock, ten minutes on
    mock.timers.enable({ apis: ['Date'], now: Date.now() });
    t.after(() => mock.timers.reset());
    const whole = quarrel();
    const want = ends(await whole.run());
    assert.deepEqual(want, [MENDED, [['confirmed', false, true]]]);
    const stuck = [];
    for (let n = 1; n <= whole.calls(); n += 1) {
      const w = quarrel();
      await assert.rejects(w.run(n), undefined, `call ${n}`);
      mock.timers.setTime(Date.now() + 11 * 60_000);
      try {
        assert.deepEqual(ends(await w.run()), want);
      } catch (e) {
        stuck.push(`${n}: ${e.message.split('\n')[0]}`);
      }
    }
    assert.deepEqual(stuck, []);
    // one more than before: the writer who asked takes the ruled sentence
    assert.equal(whole.calls(), 12);
  });
