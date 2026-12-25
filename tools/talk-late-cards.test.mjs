// A card set held on a ruled talk a side never confirmed: the late yes goes
// on with the same cards, and nothing is paid for twice.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { had, ruled } from './lib/had-testkit.mjs';
import { standInAsk } from './lib/cards-standin.mjs';
import { runCards } from './lib/cards-run.mjs';
import { MODELS, ownOrder } from './lib/cards-test-kit.mjs';
import { rankSystem } from './lib/concept-select.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { HAVE_ASK } from './lib/talks.mjs';
import { journaled } from './lib/call-journal.mjs';
import { afreshAsk, askedAfresh } from './lib/card-held.mjs';

const dir = (name) => fs.mkdtempSync(path.join(os.tmpdir(), name));
const silent = JSON.stringify({ confirmed: false, words: 'Say it again.' });

/** The ranker fails the card headed `low` once it reviews, until that card
 * is reworked. `seen`: what one order's runs share, as replays ask nothing. */
function marked(base, low, talk, seen) {
  return async (q) => {
    if (q.task.startsWith(TALK_FORM.have) || q.task.startsWith(
      TALK_FORM.rule)) return talk(q);
    seen.reviewing ||= /notes: stand-in score/.test(q.task);
    const r = await base(q);
    if (!low || !seen.reviewing || q.system !== rankSystem) return r;
    const body = JSON.parse(r.text);
    for (const [letter, score] of Object.entries(body.scores)) {
      const part = q.task.split(`[${letter}]\n`)[1].split('\n[')[0];
      if (part.includes(low) && !part.includes('Reworked: ')) {
        Object.assign(score, { reads: 1, hero: 1 });
      }
    }
    return { ...r, text: JSON.stringify(body) };
  };
}

/** The card run over one order folder, its answers kept and its filed
 * record read back, as the card step does it (card-steps.mjs). */
function cardRuns(order) {
  const at = dir('late-cards-');
  let filed = null;
  return async (ask) => {
    const rec = await runCards(order, { models: MODELS, job: 'J1',
      ask: afreshAsk(ask, (call) => journaled(at, 'cards', call), MODELS,
        askedAfresh(filed)) });
    filed = JSON.parse(JSON.stringify(rec));
    return filed;
  };
}

const has = (yes) => ({ text: yes ? had('I have it.') : silent, costUsd: 0 });
const kind = (q) => (q.task.includes(HAVE_ASK) ? 'have' : 'work');

/** `ask`, with each call that is work, not a yes, listed in `into`. */
const listed = (ask, into) => (q) => {
  if (kind(q) === 'work') into.push(`${q.channel} ${q.system} ${q.task}`);
  return ask(q);
};

/** The second run pays for nothing the held run paid for, and for nothing
 * a run with the yes does not, but the answer to the side's question. */
function paidOnce({ held, second, clean }) {
  for (const call of second) {
    const at = `${call.slice(0, 80)} … ${call.slice(-80)}`;
    assert.ok(!held.includes(call), `paid twice: ${at}`);
    assert.ok(clean.includes(call) || call.includes('Say it again.'),
      `paid besides: ${at}`);
  }
}

/** A first run held on the writer's or manager's yes, then the yes, beside
 * one where the yes is given at once. `stands`: how the manager rules. */
async function lateCards(stands) {
  const order = ownOrder();
  const good = await cardRuns(order)(standInAsk(order));
  const low = good.kept[0].filled.headline;
  const run = cardRuns(order);
  const talk = (yes) => async (q) => (q.task.startsWith(TALK_FORM.rule)
    ? { text: ruled('rule.', stands), costUsd: 0 } : has(yes));
  const real = standInAsk(order);
  // a writer told the ruling changes its card
  const writer = async (q) => {
    const r = await real(q);
    return q.task.includes('Ruling to follow') ? { ...r, text: r.text
      .replace(/("motion"\s*:\s*")/, '$1Reworked: ') } : r;
  };
  const paid = { held: [], second: [], clean: [] };
  const seen = {};
  const first = await run(listed(marked(writer, low, talk(false), seen),
    paid.held));
  const again = await run(listed(marked(writer, low, talk(true), seen),
    paid.second));
  const clean = await cardRuns(order)(listed(marked(writer, low, talk(true),
    {}), paid.clean));
  return { good, first, again, clean, paid };
}

test('a late yes on the cards: none is written or scored again', async () => {
  const { first, again, clean, paid } = await lateCards(true);
  assert.equal(first.status, 'held');
  assert.equal(paid.second.length, 0, paid.second.join('\n'));
  paidOnce(paid);
  assert.equal(again.status, 'ready', again.reasons.join(' | '));
  assert.deepEqual(again.kept, first.kept);
});

test('a late yes on a card ruled against: reworked once, and on', async () => {
  const { good, first, again, clean, paid } = await lateCards(false);
  const out = (rec) => rec.judgeDropped.map((x) => x.id);
  const victim = good.kept[0].id;
  assert.ok(out(first).includes(victim));
  assert.equal(again.status, 'ready', again.reasons.join(' | '));
  assert.ok(!out(again).includes(victim), 'reworked, so it passes');
  assert.ok(again.kept.some((k) => k.id === victim));
  assert.deepEqual(again.kept.map((k) => k.id), clean.kept.map((k) => k.id));
  // the two runs together pay for what one run with the yes pays for
  paidOnce(paid);
});
