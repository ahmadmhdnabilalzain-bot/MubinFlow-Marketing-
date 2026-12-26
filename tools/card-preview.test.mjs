// The card preview (LEDGER 4yg, 4yh), with recorded stand-ins (4sm):
// the prompt from the card, the references, the reader's refusal, one
// remake and the hold. Nothing is paid.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { cardFacts, markNameOf, screenIdsOf, cardRefs } from
  './lib/card-preview.mjs';
import { briefOf, GUIDES, promptFaults, recordFaults, standInWriter,
  writeTask, writerModel } from './lib/card-prompt-write.mjs';
import {  } from './lib/cards-test-kit.mjs';
import { madeOrder } from './lib/made-order.mjs';
import { parseRead, readFaults } from './lib/card-preview-read.mjs';
import { previewCard } from './lib/card-preview-run.mjs';
import { planOf } from './lib/card-preview-plan.mjs';
import { guidesText } from './lib/stable-guides.mjs';
import { draftCards, FIELDS, PER_WRITER } from './lib/concept-cards.mjs';
import { PNG, ROOT } from './lib/preview-testkit.mjs';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { FORM } from './lib/talk-say.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const MOVES = 'Arrival: nothing, phone same. Pointer: nothing, phone same. '
  + 'Hover: nothing, phone same. Press: nothing, phone same.';

const card = { id: 'c1', headline: 'One name. A system.',
  lead: 'Choose your system.',
  firstScreen: 'Real stock list and bookings day screens rise.',
  look: '#F4F6F8 on #10151C headline. Inter with IBM Plex Sans Arabic.',
  motion: 'Still.' };
const facts = { products: ['A - One', 'A - Two'], marks: ['Live'],
  actions: ['Start Two', 'Book a demo'], rivals: ['Salesforce'],
  footer: ['DET Licence No. 1633275', '\u00a9 2026 Q'] };
const good = [card.headline, card.lead, ...facts.products,
  ...facts.actions, ...facts.marks, ...facts.footer];
const same = { logo: { differences: [] }, screens: ['stock-list',
  'bookings-day'].map((id) => ({ id, differences: [] })) };
const faultsOf = (extra, lines = good) => readFaults({ faults: [], ...same,
  lines: [...lines, ...extra] }, card, facts);

const ids = ['stock-list', 'bookings-day'];
const brief = briefOf(card, facts, ids);
const answer = () => JSON.parse(standInWriter({ brief,
  prompting: 'write' }).text);
/** The made order as an agency's own site: its screens are a family. */
const ownSite = () => ({ ...madeOrder().order, ownSite: true });
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex');
const record = (prompt, more) => ({ model: writerModel(), writerCallId: 'w',
  reviewCallId: 'r', followed: ['x'], guides: GUIDES.map((file) => ({ file })),
  promptSha: sha(prompt), ...more });

test('the writer gets the guides whole, the card and the facts', () => {
  assert.deepEqual(screenIdsOf(card, ownSite()), ids);
  const t = writeTask(card, brief, ['the lead']);
  // the guides travel in the cached system text, whole, once
  const sent = guidesText(GUIDES, {});
  for (const g of GUIDES) {
    const whole = fs.readFileSync(path.join(ROOT, g), 'utf8').trim();
    assert.ok(sent.includes(whole), g);
  }
  for (const s of [card.headline, card.lead, card.firstScreen,
    'Book a demo', 'Reference 3', 'faults of the last attempt: the lead']) {
    assert.ok(t.includes(s), s);
  }
  assert.equal(writerModel(), 'claude-opus-5-6');
  // of two kept marks, the one for the ground the headline sits on
  const two = { brand: { kind: 'existing', logo: {
    file: 'nakhla-ink.svg, nakhla-paper.svg' } } };
  assert.equal(markNameOf(card, two), 'nakhla-paper.svg');
  assert.equal(markNameOf({ look: '#10151C on #F4F6F8' }, two),
    'nakhla-ink.svg');
});

test('code holds a written prompt to the facts and the guides', () => {
  assert.deepEqual(promptFaults(answer(), brief), []);
  const bad = (more, why) => assert.match(promptFaults({ ...answer(),
    ...more }, brief).join(), why);
  bad({ followed: ['a line no guide holds at all'] }, /quote at least/);
  bad({ crops: [] }, /no nearly whole view/);
  bad({ crops: ids.map((screen) => ({ screen, box: [0, 0, 0.5, 0.5] })) },
    /no nearly whole view/);
  bad({ prompt: answer().prompt.replace(card.headline, 'Monay') },
    /not quoted exactly/);
});

test('a prompt made by the fixed form alone is refused', () => {
  assert.match(recordFaults(undefined, 'Design one finished first screen')
    .join(), /no written record/);
});

test('a prompt whose record lacks a guide is refused', () => {
  assert.deepEqual(recordFaults(record('p'), 'p'), []);
  const lacking = record('p', { guides: GUIDES.slice(1)
    .map((file) => ({ file })) });
  assert.match(recordFaults(lacking, 'p').join(), /lacks the guide/);
  assert.match(recordFaults(record('p'), 'other').join(), /not the prompt/);
  assert.match(recordFaults(record('p', { model: 'claude-sonnet-5-6' }), 'p')
    .join(), /specialist's model/);
});

test('the reader holds the lettering to the card and records', () => {
  assert.deepEqual(faultsOf([]), []);
  assert.match(faultsOf([], good.slice(1))[0], /headline .* not exact/);
  for (const [line, why] of [['AED 99', /price/], ['Smart AI', /"AI"/],
    ['Better than Salesforce', /Salesforce/],
    ['DET Licence No. 1633999', /records/], ['\u00a9 2025 Q', /records/]]) {
    assert.match(faultsOf([line]).join(), why, line);
  }
  assert.equal(parseRead('no json'), null);
});

/** A run whose reader gives `reads` in turn (the last repeats). */
async function run(reads, more = {}) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'card-test-'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'card-files-'));
  for (const f of ['stock-list.png', 'bookings-day.png',
    'nakhla-paper.svg']) {
    fs.writeFileSync(path.join(dir, f), PNG);
  }
  const sent = [];
  const asked = [];
  const read = [];
  let n = 0;
  let ruledOn = '';
  const d = { model: 'm',
    image: async (a) => { sent.push(a); return { png: PNG,
      costUsd: 0.1 }; },
    ask: async (q) => {
      if (q.prompting) {
        asked.push(q);
        return standInWriter(q);
      }
      if (q.task.startsWith(TALK_FORM.rule)) {
        ruledOn = q.task;
        return { text: JSON.stringify({ stands: more.stands === true,
          words: 'decided by the manager' }) };
      }
      if (q.task.startsWith(TALK_FORM.have)) return { text: had('I have it.') };
      if (q.task.startsWith(FORM.confirm)) {
        return { text: '{"settled":false,"words":"it is still wrong"}' };
      }
      if (q.task.startsWith('The manager ruled')) {
        return { text: 'The lettering has to change.' };
      }
      if (q.task.startsWith('The reader holds')) {
        return { text: 'The lettering is what I could make.' };
      }
      read.push(q.files.map((f) => f.name));
      const more1 = Array.isArray(more.read)
        ? more.read[Math.min(n, 1)] : more.read;
      return { costUsd: 0.01, text: JSON.stringify({ faults: [], ...same,
        ...more1, lines: reads[Math.min(n++, reads.length - 1)] }) };
    } };
  const opts = { 'screens-dir': dir, 'brand-dir': dir };
  const row = await previewCard({ ...card, planId: 'call-1', ...more },
    // our own order: its wordmark says so, so our screens are known
    { out, order: { brand: { kind: 'existing', logo: {
      file: 'nakhla-paper.svg' } } }, opts, facts }, d);
  const file = path.join(out, `talks-${card.id}.json`);
  const talks = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  const again = () => previewCard({ ...card, planId: 'call-1' }, { out,
    order: { brand: { kind: 'existing', logo: {
      file: 'nakhla-paper.svg' } } }, opts, facts }, d);
  return { row, sent, asked, read, talks, again, out, ruledOn,
    dir: path.join(out, card.id) };
}

test('references go with the call; one remake fixes it', async () => {
  const r = await run([good.slice(1), good]);
  assert.equal(r.row.outcome, 'passed');
  assert.equal(r.row.rounds, 2);
  assert.deepEqual(r.sent[0].refs.map((x) => x.label), ['wordmark',
    'screen bookings-day', 'screen stock-list']);
  assert.match(r.asked[2].task, /headline .* is missing/);
  assert.deepEqual(r.read[0].slice(1), ['logo.png',
    'screen-bookings-day.png', 'screen-stock-list.png']);
  for (const f of ['prompt.txt', 'preview.png', 'check.json',
    'prompt-record.json']) {
    assert.ok(fs.existsSync(path.join(r.dir, f)), f);
  }
});

test('a refusal is a talk the reader confirms in its words', async () => {
  const r = await run([good.slice(1), good]);
  const [t] = r.talks;
  assert.equal(t.state, 'confirmed');
  assert.deepEqual([t.asker, t.to],
    ['quality-reviewer', 'generation-specialist']);
  assert.match(t.turns[0].text, /"lines"/);
  assert.equal(t.turns.at(-1).by, 'quality-reviewer');
  assert.match(t.turns.at(-1).text, /"lines"/);
});

test('a picture that passes first opens no talk', async () => {
  assert.deepEqual((await run([good])).talks, []);
});

test('a reader who refuses for ever costs exactly two', async () => {
  const r = await run([good.slice(1)]);
  const [t] = r.talks;
  const of = (kind) => t.turns.filter((x) => x.kind === kind);
  assert.equal(of('again').length, 3);
  assert.equal(of('ruling').length, 1);
  assert.equal(of('confirm').length, 2);
  // what code found is an event, never the reader's words
  assert.match(of('event')[0].text, /headline/);
  assert.doesNotMatch(of('ask')[0].text, /Event:|held to/);
  assert.equal(r.row.outcome, 'held');
  assert.match(r.row.reasons.join(), /headline.*ruled: decided/);
  for (let n = 0; n < 2; n += 1) {
    assert.equal((await r.again()).outcome, 'held');
  }
  assert.equal(r.sent.length, 2);
});

test('the manager lets the better picture stand', async () => {
  const r = await run([good], { stands: true, read: [
    { faults: ['the hand is soft'] },
    { faults: ['the hand is soft', 'the light is flat'] }] });
  assert.equal(r.row.outcome, 'passed');
  assert.deepEqual(r.row.reasons, []);
  assert.equal(r.sent.length, 2);
  const kept = JSON.parse(fs.readFileSync(
    path.join(r.out, 'pictures-c1.json'), 'utf8'));
  assert.equal(kept.pictures.length, 2);
});

test('a stop between passes buys no third picture', async () => {
  const r = await run([good.slice(1)]);
  // as a run that died after the second picture leaves it
  fs.rmSync(path.join(r.out, 'talks-c1.json'));
  const file = path.join(r.out, 'pictures-c1.json');
  const kept = JSON.parse(fs.readFileSync(file, 'utf8'));
  delete kept.verdict;
  fs.writeFileSync(file, JSON.stringify(kept));
  await r.again();
  assert.equal(r.sent.length, 2);
});

test('the writer call is the render\'s plan id', async () => {
  const r = await run([good]);
  assert.equal(r.sent[0].planId, 'stand-in-write');
  const line = (callId, costUsd, more) => ({ callId, costUsd,
    step: 'concept-cards', outcome: 'ok', role: 'marketing-strategist',
    delivered: true, pool: { segments: ['s'] }, ...more });
  const rec = { seats: [{ lens: 'sector-led', round: 1, costUsd: 0.09 }] };
  const kept = { id: 'card-s-3', lens: 'sector-led' };
  const lines = [line('old', 0.08), line('mine', 0.09),
    line('other', 0.09, { role: 'copywriter' })];
  assert.deepEqual(planOf(kept, rec, lines), { planId: 'mine' });
  assert.deepEqual(planOf({ ...kept, planCallId: 'old' }, rec, lines),
    { planId: 'old' });
  for (const bad of [[], [...lines, line('twin', 0.09)],
    [line('mine', 0.09, { delivered: false })]]) {
    assert.match(planOf(kept, rec, bad).planWhy, /4tz/);
  }
});

test('a card with no plan call is held before any call', async () => {
  const r = await run([good], { planId: undefined, planWhy: 'none (4tz)' });
  assert.equal(r.sent.length, 0);
  assert.deepEqual(r.row.reasons, ['none (4tz)']);
});

test('a writer\'s call id is filed on each of its cards', async () => {
  const ask = async () => ({ callId: 'w-1', costUsd: 0, text: JSON
    .stringify({ cards: Array(PER_WRITER).fill(Object.fromEntries(FIELDS
      .map((f) => [f, f === 'suits' ? 'film' : MOVES]))) }) });
  const order = ownSite();
  const cwd = process.cwd();
  process.chdir(ROOT);
  try {
    const got = await draftCards(order, { ask, job: 'INT-test',
      models: { cd: 'm', sonnet: 'm' }, jobsRoot: os.tmpdir() });
    assert.deepEqual([...new Set(got.cards.map((c) => c.planCallId))],
      ['w-1']);
  } finally { process.chdir(cwd); }
});

test('5bk: our own order sends no status mark and no "null"', () => {
  const f = cardFacts(ownSite());
  assert.deepEqual(f.marks, []);
  assert.doesNotMatch(writeTask(card, briefOf(card, f, ['stock-list'])),
    /Status marks|^"null"$|^"Live"$/m);
});

test('a card may name any screen the order has on file', () => {
  const said = { firstScreen: 'The bookings form beside the stock home.' };
  assert.deepEqual(screenIdsOf(said, ownSite()).sort(),
    ['bookings-form', 'stock-home']);
});

test('a further product has its own button to the contact form; no '
  + 'drawing is lettered', () => {
  const name = 'Actions: Nakhla - Stock Start opens the app (book a demo); '
    + 'Bookings: book a walkthrough';
  const f = cardFacts({ ...ownSite(), amendments: [{ changes: [{ kind:
    'service', action: 'change', name }] }] });
  assert.deepEqual(f.actions, ['Start Stock', 'Book a demo',
    'Book a walkthrough']);
  const t = writeTask(card, briefOf(card, f, ['stock-list']));
  assert.match(t, /"Book a walkthrough"/);
  assert.match(t, /Drawings are fine lines without text/);
});

test('our own site shows a real screen of every product', () => {
  const order = ownSite();
  const got = (first, o = order) => cardRefs({ ...card, firstScreen: first },
    o, {}).screens.map((s) => s.id);
  assert.deepEqual(got('the real stock list beside a plan'),
    ['stock-list', 'bookings-day']);
  assert.deepEqual(got('the real stock home and stock list'),
    ['stock-home', 'stock-list', 'bookings-day']);
  assert.deepEqual(got('a phone with the real bookings form screen'),
    ['bookings-form', 'stock-home']);
  // another's site is shown only what its card names
  assert.deepEqual(got('the real stock list beside a plan',
    { ...order, ownSite: false }), ['stock-list']);
});

test('no ruling lifts what code holds against a picture', async () => {
  for (const [lines, why] of [
    [[...good, 'DET Licence No. 1633999'], /1633999.*records/],
    [[...good, 'Better than Salesforce'], /another company.*Salesforce/],
    [[...good, 'AED 99'], /price/], [[...good, 'Smart AI'], /"AI"/],
    [good.slice(1), /headline.*not exact/]]) {
    const r = await run([lines], { stands: true });
    assert.equal(r.row.outcome, 'held', String(why));
    assert.match(r.row.reasons.join(), why);
    assert.equal(r.sent.length, 2);
    // the manager is told before the ruling, as an event
    assert.match(r.ruledOn, /no ruling lifts.*held/s);
  }
});

test('a ruling lets through only what the reader judged', async () => {
  const r = await run([good], { stands: true,
    read: { faults: ['the hand is soft'] } });
  assert.equal(r.row.outcome, 'passed');
  assert.deepEqual(r.row.reasons, []);
});

test('the picture code does not hold is the one shown', async () => {
  // the first has one held fault; the second only the reader's two
  const r = await run([[...good, 'AED 99'], good], { stands: true,
    read: [{}, { faults: ['the hand is soft', 'the light is flat'] }] });
  assert.equal(r.row.outcome, 'passed');
});
