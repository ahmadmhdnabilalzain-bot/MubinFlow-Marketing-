// The rule check of the ideas is by meaning (LEDGER 5br).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cardFindings, fillTyped, MEND, meaningRead,
} from './lib/card-meaning.mjs';
import { runCards } from './lib/cards-run.mjs';
import { draftCards } from './lib/concept-cards.mjs';
import { standInAsk } from './lib/cards-standin.mjs';
import { slotTable } from './lib/concept-slots.mjs';
import { ownOrder } from './lib/cards-test-kit.mjs';

const MODELS = { cd: 'claude-opus-5-6', sonnet: 'claude-sonnet-5-6' };
const SEAT = () => ({ model: MODELS.sonnet, role: 'copywriter',
  system: 'You write cards.' });
const clear = (notes) => JSON.stringify({ findings: [], setAside: null,
  notes });

async function one() {
  const o = ownOrder();
  const d = { models: MODELS, job: 'J1', ask: standInAsk(o) };
  const r = await draftCards(o, d);
  const card = r.cards.find((c) => c.id === 'card-b-1');
  return { o, d, card: { ...card, lead: `${card.lead} Smart modules.` } };
}

test('a word code finds is a note, never a drop', async () => {
  const { o, d, card } = await one();
  const { exact, notes } = cardFindings(o, card);
  assert.deepEqual(exact, []);
  assert.ok(notes.some((n) => n.why === 'card-modules'));
  const ask = async (q) => ({ model: q.model, costUsd: 0, text:
    clear(notes.map((_, index) => ({ index, breaks: false,
      why: 'meant otherwise' }))) });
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
  if (!/^Rule read/.test(q.system)) {
    asked.push(q);
    const card = JSON.parse(/\{[\s\S]*?\n?\}(?=\n\n## What)/.exec(
      q.task)[0]);
    return { model: q.model, text: JSON.stringify({ card: { ...card,
      lead: card.lead.replace(' Smart modules.', '') } }) };
  }
  const draft = q.task.split('--- the draft ---')[1].split('\n\n---')[0];
  const file = /^### (\S+)$/m.exec(q.task)[1];
  const notes = q.task.match(/^\d+\. "/gm) ?? [];
  const bad = draft.includes('Smart modules');
  return { model: q.model, text: JSON.stringify({ setAside: null,
    findings: bad ? [{ file, line: 1, words: 'Smart modules',
      why: 'a complete system', fix: 'drop the words' }] : [],
    notes: notes.map((_, index) => ({ index, breaks: false,
      why: 'the finding says it' })) }) };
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
  const ask = async (q) => ({ model: q.model, text: JSON.stringify({
    findings: [], setAside: { reason: 'it cannot be corrected' },
    notes: (q.task.match(/^\d+\. "/gm) ?? []).map((_, index) => ({ index,
      breaks: false, why: 'no' })) }) });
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
    const r = await runCards(o, { models: MODELS, job: 'J1', ask });
    const fixes = asked.filter((q) => MEND.test(q.task));
    assert.equal(fixes.length, r.adjusted.length);
    assert.ok(r.kept.every((k) => r.adjusted.some((a) => a.id === k.id)));
    assert.match(fixes[0].task, /reviewer's notes: stand-in score/);
    assert.ok(r.adjusted[0].before && r.adjusted[0].after);
  });
