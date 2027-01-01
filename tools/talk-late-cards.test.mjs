// The real card step (journal, filed record, held rows) held on a talk a
// side has not confirmed: run again, it asks only for that yes.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { rankSystem } from './lib/concept-select.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { releaseAll } from './lib/card-release-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { HAVE_ASK } from './lib/talks.mjs';
import { DROP_READ } from './lib/cards-drop-talk.mjs';

const no = JSON.stringify({ confirmed: false, words: 'Say it again.' });

/** The card's fault is its low rank: a matter of composition. */
const LOOK = { 'stand-in score A': 'composition',
  'This fault still stands': 'composition' };

/** One order. `seat.yes`: what a side asked to have a ruling replies;
 * `seat.low`: a headline the ranker fails once it reviews, until that card
 * is reworked; `seat.stands`: how the manager rules; `seat.die`: the run
 * stops as the rework is asked; `seat.stuck`: the writer changes nothing. */
function order(seat) {
  const file = cardOrder();
  const { deps } = standInDeps(file);
  const calls = [];
  let reviewing = false;
  const mark = (q, r) => {
    reviewing ||= /notes: stand-in score/.test(q.task);
    if (!seat.low || !reviewing || q.system !== rankSystem) return r;
    const body = JSON.parse(r.text);
    for (const [letter, s] of Object.entries(body.scores)) {
      const part = q.task.split(`[${letter}]\n`)[1].split('\n[')[0];
      if (part.includes(seat.low) && !part.includes('Reworked: ')) {
        Object.assign(s, { reads: 1, hero: 1 });
      }
    }
    return { ...r, text: JSON.stringify(body) };
  };
  const ask = async (q) => {
    // the dropper's read of the writer's answer says its own fields
    const have = q.task.includes(HAVE_ASK) || q.task.startsWith(DROP_READ);
    const rework = q.task.includes('Ruling to follow');
    calls.push(have ? 'have' : rework ? 'rework'
      : `${q.channel} ${q.task.slice(0, 60)}`);
    if (have) return { text: seat.yes, costUsd: 0 };
    const lift = lifting(q.task, LOOK);
    if (lift) return { text: lift, costUsd: 0 };
    // the dropper's check of its own taken-back drop
    if (q.task.startsWith('Confirm or not.')) {
      const text = JSON.stringify({ settled: true, words: 'Closed.' });
      return { text, costUsd: 0 };
    }
    if (q.task.startsWith(TALK_FORM.rule)) {
      return { text: ruled('rule.', seat.stands), costUsd: 0 };
    }
    if (rework && seat.die) throw new Error('the run stopped here');
    const r = mark(q, await deps.ask(q));
    return rework && !seat.stuck ? { ...r, text: r.text
      .replace(/("motion"\s*:\s*")/, '$1Reworked: ') } : r;
  };
  const docs = path.join(path.dirname(file), 'docs', 'concept-cards.json');
  const run = async () => {
    calls.length = 0;
    const r = await runCardStep('concept-cards', { file,
      deps: { ...deps, ask }, jobNumber: 'job-1' });
    return { ok: r.ok, message: r.message, calls: [...calls],
      rec: JSON.parse(fs.readFileSync(docs, 'utf8')),
      rows: (JSON.parse(fs.readFileSync(file, 'utf8')).approvals ?? [])
        .filter((x) => x.kind === 'held') };
  };
  return { run, calls, file, release: () => releaseAll(file) };
}

/** A headline of a card a clean run keeps. */
async function victim() {
  const got = await order({ yes: had('I have it.'), stands: true }).run();
  return got.rec.kept[0].filled.headline;
}

for (const [name, yes] of [['a no', no], ['prose', 'Not yet, I cannot.']]) {
  for (const stands of [true, false]) {
    test(`held on ${name}, ruled ${stands}: ten runs ask only that`,
      async () => {
        const seat = { yes, stands, low: await victim() };
        const { run, release } = order(seat);
        const first = await run();
        assert.equal(first.ok, false);
        // held: no card is named in the place of one whose talk waits
        const out = (first.rec.replaced ?? []).map((x) => x.out);
        assert.deepEqual(first.rows.filter((r) => out.some((id) =>
          r.matter.endsWith(`/card-${id}`))), []);
        assert.equal(first.rows.length >= 1, true, 'no held row');
        const rows = first.rows.map((r) => r.matter);
        assert.equal(new Set(rows).size, rows.length, 'one row a talk');
        for (let n = 2; n <= 10; n++) {
          const again = await run();
          assert.equal(again.ok, false);
          assert.deepEqual(again.calls, [], `run ${n}`);
          assert.deepEqual(again.rows.map((r) => r.matter), rows);
        }
        seat.yes = had('I have it.');
        release();
        const late = await run();
        if (yes === no && !stands) {
          // the manager overrules a drop for a sector nobody could read:
          // no matter of taste, so it stays held with that talk's one row
          assert.equal(late.ok, false);
          assert.match(late.message, /is ruled "stands", not lifted/);
          assert.equal(late.rows.length, 1, JSON.stringify(late.rows));
          assert.match(late.rows[0].matter, /\/drops-1-/);
          assert.equal(late.rows[0].talk, late.rows[0].matter);
        } else {
          assert.equal(late.ok, true, late.message);
          assert.deepEqual(late.rows, []);
        }
        const after = await run();
        assert.deepEqual(after.calls, []);
      });
  }
}

const rules = (calls) => calls.filter((c) => c.includes(TALK_FORM.rule
  .slice(0, 30)));

test('stopped at the rework: the next run does it, ruled once', async () => {
  const seat = { yes: had('I have it.'), stands: false, die: true,
    low: await victim() };
  const { run, calls } = order(seat);
  await run().catch(() => {});
  assert.equal(rules(calls).length, 1);
  seat.die = false;
  const next = await run();
  assert.equal(next.ok, true, next.message);
  assert.deepEqual(rules(next.calls), [], 'ruled a second time');
  assert.deepEqual(next.rows, []);
});

test('a rework that comes to nothing: ten runs, no call', async () => {
  const seat = { yes: had('I have it.'), stands: false, stuck: true,
    low: await victim() };
  const { run } = order(seat);
  const first = await run();
  const kept = first.rec.kept.map((k) => k.filled.headline);
  for (let n = 2; n <= 10; n++) {
    const again = await run();
    assert.equal(again.ok, first.ok);
    assert.deepEqual(again.calls, [], `run ${n}`);
  }
  if (first.ok) assert.ok(!kept.includes(seat.low), 'the ruled card shipped');
  else assert.ok(first.rows.length > 0, 'held with no row');
});

/** The Account Manager's answer to every open row, by the real release. */
async function answerAll(file) {
  for (const r of openRows(file, 'job-1')) {
    await releaseRow(file, 'job-1', { matter: r.matter, words: 'Again.',
      by: 'account-manager' });
  }
}

for (const complies of [true, false]) {
  test(`released, the stuck writer is asked again: complies ${complies}`,
    async () => {
      const seat = { yes: had('I have it.'), stands: false, stuck: true,
        low: await victim() };
      const { run, file } = order(seat);
      await run();
      seat.stuck = !complies;
      await answerAll(file);
      const next = await run();
      assert.equal(next.calls.filter((c) => c === 'rework').length, 1,
        'the writer was not asked again, alone');
      assert.equal(next.calls.filter((c) => c === 'have'
        || c.includes(TALK_FORM.rule.slice(0, 30))).length, 0);
      if (complies) {
        assert.ok(next.calls.some((c) => c.startsWith('cards-review')),
          'the changed card did not go to its judge');
        assert.ok(!next.rows.some((r) => r.matter.includes('/card-')));
        return;
      }
      assert.equal(next.ok, false);
      assert.ok(next.rows.length > 0, 'held with no row');
      assert.deepEqual((await run()).calls, []);
    });
}
