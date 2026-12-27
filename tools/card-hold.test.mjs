// The real card step with a talk not confirmed: held as filed, no call,
// one row; released, it asks only what is missing and goes on.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { rankSystem } from './lib/concept-select.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { releaseAll } from './lib/card-release-testkit.mjs';
import { talksOf } from './lib/card-talk-step.mjs';
import { HAVE_ASK } from './lib/talks.mjs';

/** One order. `seat.yes`: what a side asked to have a ruling replies;
 * `seat.low`: a headline the ranker fails once it reviews; `seat.miss`: the
 * ranker leaves one card unscored. */
/** The card's fault is its low rank: a matter of composition. */
const LOOK = { 'stand-in score A': 'composition',
  'This fault still stands': 'composition' };

function order(seat) {
  const file = cardOrder();
  const { deps } = standInDeps(file);
  const calls = [];
  let reviewing = false;
  const mark = (q, r) => {
    reviewing ||= /notes: stand-in score/.test(q.task);
    if (q.system !== rankSystem) return r;
    const body = JSON.parse(r.text);
    if (seat.miss) delete body.scores[Object.keys(body.scores)[0]];
    for (const [letter, s] of Object.entries(body.scores)) {
      const part = q.task.split(`[${letter}]\n`)[1].split('\n[')[0];
      if (reviewing && part.includes(seat.low)) {
        Object.assign(s, { reads: 1, hero: 1 });
      }
    }
    return { ...r, text: JSON.stringify(body) };
  };
  const ask = async (q) => {
    const have = q.task.includes(HAVE_ASK);
    calls.push(have ? 'have' : q.task.slice(0, 40));
    if (have) return { text: seat.yes, costUsd: 0 };
    const lift = lifting(q.task, LOOK);
    if (lift) return { text: lift, costUsd: 0 };
    if (q.task.startsWith('Confirm or not.')) {
      return { text: had('Closed.'), costUsd: 0 };
    }
    if (q.task.startsWith(TALK_FORM.rule)) {
      return { text: ruled('rule.', true), costUsd: 0 };
    }
    return mark(q, await deps.ask(q));
  };
  const docs = path.join(path.dirname(file), 'docs', 'concept-cards.json');
  const run = async () => {
    calls.length = 0;
    const r = await runCardStep('concept-cards', { file,
      deps: { ...deps, ask }, jobNumber: 'job-1' });
    return { ok: r.ok, message: r.message, calls: [...calls],
      text: fs.readFileSync(docs, 'utf8'),
      rows: (JSON.parse(fs.readFileSync(file, 'utf8')).approvals ?? [])
        .filter((x) => x.kind === 'held') };
  };
  const release = () => releaseAll(file);
  return { run, release };
}

async function victim() {
  const got = await order({ yes: had('I have it.') }).run();
  return JSON.parse(got.text).kept[0].filled.headline;
}

/** Ten runs after the first: nothing asked, nothing written, one row. */
async function stays(run, first) {
  assert.equal(first.ok, false);
  // one row for each talk the record still waits on, and no other
  const waiting = talksOf(JSON.parse(first.text))
    .filter((t) => t.state !== 'confirmed');
  assert.ok(waiting.length > 0, first.message);
  assert.equal(first.rows.length, waiting.length, first.message);
  for (let n = 2; n <= 11; n++) {
    const again = await run();
    assert.equal(again.ok, false, `run ${n}`);
    assert.deepEqual(again.calls, [], `run ${n}`);
    assert.equal(again.text, first.text, `run ${n} wrote the record`);
    assert.deepEqual(again.rows, first.rows);
  }
}

const no = JSON.stringify({ confirmed: false, words: 'Say it again.' });

for (const [name, yes] of [['a no', no], ['prose', 'Not yet, I cannot.']]) {
  test(`held on ${name}: no call until released, then on`, async () => {
    const seat = { yes, low: await victim() };
    const { run, release } = order(seat);
    await stays(run, await run());
    seat.yes = had('I have it.');
    release();
    const late = await run();
    assert.equal(late.ok, true, late.message);
    assert.deepEqual(late.calls.filter((c) => c.startsWith(TALK_FORM.rule
      .slice(0, 40))), [], 'ruled a second time');
    assert.deepEqual(late.rows, []);
  });
}

test('a card the ranker leaves unscored never turns ready', async () => {
  const seat = { yes: no, miss: true, low: 'no such headline' };
  const { run } = order(seat);
  const first = await run();
  await stays(run, first);
});

test('released, a card still unscored keeps its talk: held again',
  async () => {
    const seat = { yes: had('I have it.'), miss: true, low: 'none' };
    const { run, release } = order(seat);
    const first = await run();
    assert.equal(first.ok, false);
    const ids = JSON.parse(first.text).talks.map((t) => t.id);
    release();
    const again = await run();
    assert.equal(again.ok, false, 'ready with a card unscored');
    const now = JSON.parse(again.text);
    assert.equal(now.status, 'held');
    assert.deepEqual(ids.filter((id) => !now.talks.some((t) => t.id === id)),
      [], 'a filed talk left the record');
  });
