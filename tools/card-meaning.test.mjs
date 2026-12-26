// The rule check of the ideas is by meaning (LEDGER 5br).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cardFindings, fillTyped, MEND, meaningRead,
} from './lib/card-meaning.mjs';
import { runCards } from './lib/cards-run.mjs';
import { lastRead } from './lib/cards-review.mjs';
import { rankSystem } from './lib/concept-select.mjs';
import { batchesOf, sectionsOf } from './lib/rule-sections.mjs';
import { draftCards } from './lib/concept-cards.mjs';
import { standInAsk } from './lib/cards-standin.mjs';
import { slotTable } from './lib/concept-slots.mjs';
import { jobsRoot, ownOrder } from './lib/cards-test-kit.mjs';
import { ruleSeat } from './lib/had-testkit.mjs';

const MODELS = { cd: 'claude-opus-5-6', sonnet: 'claude-sonnet-5-6' };
const SEAT = () => ({ model: MODELS.sonnet, role: 'copywriter',
  system: 'You write cards.' });
/** An answer that gives every draft of the message a verdict. */
const answer = (task, of) => {
  const parts = task.split(/^--- (?:draft (.+)|the draft) ---$/m).slice(1);
  const rows = [];
  for (let i = 0; i < parts.length; i += 2) {
    const notes = (parts[i + 1].match(/^\d+\. "/gm) ?? []).map((_, index) =>
      ({ index, breaks: false, why: 'meant otherwise' }));
    rows.push({ id: parts[i], ...of(parts[i + 1], notes) });
  }
  return JSON.stringify(rows.length === 1 && !rows[0].id ? rows[0]
    : { drafts: rows });
};
const clear = (task) => answer(task, (_, notes) => ({ findings: [],
  setAside: null, notes }));

async function one() {
  const o = ownOrder();
  const d = { models: MODELS, job: 'J1',
    jobsRoot: jobsRoot(), ask: standInAsk(o) };
  const r = await draftCards(o, d);
  const card = r.cards.find((c) => c.id === 'card-b-1');
  return { o, d, card: { ...card, lead: `${card.lead} Smart modules.` } };
}

test('a word code finds is a note, never a drop', async () => {
  const { o, d, card } = await one();
  const { exact, notes } = cardFindings(o, card);
  assert.deepEqual(exact, []);
  assert.ok(notes.some((n) => n.why === 'card-modules'));
  const ask = async (q) => ({ model: q.model, costUsd: 0,
    text: clear(q.task) });
  const got = await meaningRead(o, [card], { ...d, ask }, SEAT);
  assert.equal(got.kept.length, 1);
  assert.equal(got.records['card-b-1'].status, 'clear');
});

test('a product name typed as words is written as its slot', async () => {
  const { o, card } = await one();
  const t = slotTable(o);
  const typed = { ...card, lead: `See ${t.products[0].name} {brand}.` };
  assert.equal(fillTyped(typed, t).lead, 'See {product:1} {brand}.');
  assert.equal(fillTyped({ lead: `${t.brand} builds.` }, t).lead,
    '{brand} builds.');
});

/** A reader that faults "modules" until the card no longer says it. */
const reader = (asked) => async (q) => {
  if (/^Talk\./.test(q.system)) {
    return { model: q.model, text: ruleSeat(q, 'It stands now.') };
  }
  if (!/^Rule read/.test(q.system)) {
    asked.push(q);
    const card = JSON.parse(/\{[\s\S]*?\n?\}(?=\n\n## What)/.exec(
      q.task)[0]);
    return { model: q.model, text: JSON.stringify({ card: { ...card,
      lead: card.lead.replace(' Smart modules.', '') } }) };
  }
  const file = /^### (\S+)$/m.exec(q.system)[1];
  return { model: q.model, text: answer(q.task, (draft, notes) => ({
    setAside: null, notes,
    findings: draft.split('\n---')[0].includes('Smart modules')
      ? [{ file, line: 1, words: 'Smart modules', why: 'a complete system',
        fix: 'drop the words' }] : [] })) };
};

test('a real fault goes back to the writer and is read again', async () => {
  const { o, d, card } = await one();
  const asked = [];
  const got = await meaningRead(o, [card], { ...d, ask: reader(asked) },
    SEAT);
  assert.equal(asked.length, 1);
  assert.match(asked[0].task, /line 1: "Smart modules"/);
  assert.equal(got.kept.length, 1, got.dropped[0]?.faults.join());
  assert.doesNotMatch(got.kept[0].lead, /modules/);
});

test('set aside only by the reader, with its reason', async () => {
  const { o, d, card } = await one();
  const ask = async (q) => ({ model: q.model, text: answer(q.task,
    (_, notes) => ({ findings: [], notes,
      setAside: { reason: 'it cannot be corrected' } })) });
  const got = await meaningRead(o, [card], { ...d, ask }, SEAT);
  assert.deepEqual(got.kept, []);
  assert.match(got.dropped[0].faults[0], /cannot be corrected/);
});

test('a card the reader never read is held, not passed', async () => {
  const { o, d, card } = await one();
  const ask = async () => { throw new Error('no answer'); };
  const got = await meaningRead(o, [card], { ...d, ask }, SEAT);
  assert.deepEqual(got.kept, []);
  assert.match(got.dropped[0].faults[0], /not read/);
});

test('the ranking\'s faults go back to the writer before the picture',
  async () => {
    const o = ownOrder();
    const real = standInAsk(o);
    const asked = [];
    const ask = async (q) => {
      asked.push(q);
      return real(q);
    };
    const r = await runCards(o, { models: MODELS, job: 'J1',
    jobsRoot: jobsRoot(), ask });
    const fixes = asked.filter((q) => MEND.test(q.task));
    assert.equal(fixes.length, r.adjusted.length);
    assert.ok(r.shown.every((id) => r.adjusted.some((a) => a.id === id)));
    assert.ok(fixes.some((q) => /notes: stand-in score/.test(q.task)));
    assert.ok(r.adjusted[0].before && r.adjusted[0].after);
    const ranks = asked.map((q, i) => [q, i]).filter(([q]) => q.system
      === rankSystem).map(([, i]) => i);
    assert.ok(ranks.at(-1) > asked.indexOf(fixes.at(-1)), 'scored again');
  });

test('one read for all the cards, and it is the system text', async () => {
  const o = ownOrder();
  const real = standInAsk(o);
  const reads = [];
  const ask = async (q) => {
    if (/^Rule read/.test(q.system)) reads.push(q);
    return real(q);
  };
  const d = { models: MODELS, job: 'J1',
    jobsRoot: jobsRoot(), ask };
  const r = await draftCards(o, d);
  const got = await meaningRead(o, r.cards, d, SEAT);
  const batches = batchesOf(sectionsOf('website'));
  assert.equal(reads.length, batches.length, 'one call a batch, not a card');
  assert.ok(reads.every((q) => q.system.includes('\n### ')));
  assert.equal(got.kept.length, 11);
  for (const c of got.kept) {
    assert.ok(reads[0].task.includes(`--- draft ${c.id} ---`), c.id);
  }
});

/** A card scored below the mark until it is taken out. */
const marking = (order, low) => {
  const real = standInAsk(order);
  return async (q) => {
    const r = await real(q);
    if (q.system !== rankSystem) return r;
    const body = JSON.parse(r.text);
    for (const [letter, s] of Object.entries(body.scores)) {
      const part = q.task.split(`[${letter}]\n`)[1].split('\n[')[0];
      if (part.includes(low)) Object.assign(s, { reads: 1, hero: 1 });
    }
    return { ...r, text: JSON.stringify(body) };
  };
};

test('90 holds for what is shown: a card that falls is replaced', async () => {
  const o = ownOrder();
  const first = await runCards(o, { models: MODELS, job: 'J1',
    jobsRoot: jobsRoot(),
    ask: standInAsk(o) });
  const victim = first.kept[0];
  const real = marking(o, victim.filled.headline);
  let adjusting = false;
  const ask = async (q) => {
    // the ranking's own notes: the review has begun
    if (/notes: stand-in score/.test(q.task)) adjusting = true;
    return adjusting ? real(q) : standInAsk(o)(q);
  };
  const r = await runCards(o, { models: MODELS, job: 'J1',
    jobsRoot: jobsRoot(), ask });
  assert.ok(!r.shown.includes(victim.id), 'below after adjustment');
  assert.ok(r.judgeDropped.some((x) => x.id === victim.id));
  assert.ok(r.replaced.some((x) => x.out === victim.id));
});

/** The reader above, and a plain word for each seat of its talk. */
const talking = (asked, mends) => async (q) => (/^Talk\./.test(q.system)
  ? { model: q.model, text: ruleSeat(q, 'I hear it; the card falls.') }
  : mends ? reader(asked)(q)
    : /^Rule read/.test(q.system) ? reader(asked)(q)
      : { model: q.model, text: JSON.stringify({ card: JSON.parse(
        /\{[\s\S]*?\n?\}(?=\n\n## What)/.exec(q.task)[0]) }) });

test('5dg: no card falls to a read without a confirmed talk', async () => {
  const { o, d, card } = await one();
  const got = await meaningRead(o, [card],
    { ...d, ask: talking([], false) }, SEAT, { rounds: 0 });
  assert.equal(got.dropped.length, 1);
  const [talk] = got.records['card-b-1'].talks;
  assert.equal(talk.state, 'confirmed');
  assert.ok(talk.turns.some((t) => t.kind === 'ruling'));
});

test('5dg: the last read is a talk, and its mended card goes on',
  async () => {
    const { o, d, card } = await one();
    const rec = { gateDropped: [], ruleReads: {}, costUsd: 0 };
    const out = await lastRead(o, [{ card }],
      { ...d, ask: talking([], true) }, rec);
    assert.doesNotMatch(out[0].card.lead, /Smart modules/);
    assert.equal(rec.ruleReads['card-b-1'].talks[0].state, 'confirmed');
  });

test('a correction is the writer\'s adjust step, not a review', async () => {
  const { o, d, card } = await one();
  const asked = [];
  await meaningRead(o, [card], { ...d, ask: reader(asked) }, SEAT);
  const corrections = asked.filter((q) => MEND.test(q.task));
  assert.deepEqual(corrections.map((q) => [q.step, q.model]),
    [['adjust', MODELS.sonnet]]);
});
