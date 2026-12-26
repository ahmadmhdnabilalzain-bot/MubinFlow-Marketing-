// The card path's steps over an order file (LEDGER 4yg, 4yh, 4lc): the
// real gates and runs on the recorded stand-ins (USD 0), resumed after a
// stop without one call asked twice.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { runCardStep } from './lib/card-steps.mjs';
import { cardPicturesStep } from './lib/card-pictures.mjs';
import { journaled } from './lib/call-journal.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const step = (file, name, deps) => runCardStep(name, { file, deps,
  jobNumber: 'job-1' });

test('a repeated call is answered from the journal', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jr-'));
  let n = 0;
  const call = async () => ({ text: `${++n}`, png: Buffer.from('a') });
  const a = journaled(dir, 's', call);
  assert.equal((await a({ task: 't' })).text, '1');
  const again = journaled(dir, 's', call);
  const r = await again({ task: 't' });
  assert.deepEqual([r.text, r.png.toString(), n], ['1', 'a', 1]);
  await journaled(dir, 'other', call)({ task: 't' });
  assert.equal(n, 2);
});

test('cards are filed on the order and nothing is asked twice',
  async () => {
    const file = cardOrder();
    const { deps, calls } = standInDeps(file);
    assert.equal((await step(file, 'concept-cards', deps)).ok, true);
    const o = read(file);
    assert.ok(o.signed.includes('concept-cards'));
    const first = calls.length;
    // a stop before the order was written
    fs.writeFileSync(file, JSON.stringify({ ...o, signed: [
      'client-brief'], records: o.records.filter((r) => r.artifact
      === 'client-brief') }));
    assert.equal((await step(file, 'concept-cards', deps)).ok, true);
    assert.equal(calls.length, first);
  });

// a card record is built by code: its author says what it took from
// each document it was built from, and may hold it (4sm)
const spoken = (file) => read(file).talks.filter((t) =>
  t.channel === 'hand-over').map((t) => [t.id, t.state]);

test('each card record carries its author\'s own sentence', async () => {
  const file = cardOrder();
  const { deps } = standInDeps(file);
  await step(file, 'concept-cards', deps);
  await step(file, 'card-preview', deps);
  assert.deepEqual(spoken(file), [
    ['hand-over/client-brief@1>creative-director', 'confirmed'],
    ['hand-over/concept-cards@1>generation-specialist', 'confirmed']]);
});

test('a wrong fact in the brief holds the card set unsigned', async () => {
  const file = cardOrder();
  const { deps } = standInDeps(file);
  deps.seat = async () => JSON.stringify({ 'client-brief@1': {
    words: 'The stock list is not theirs.', wrong: true },
  own: { wrong: false } });
  const r = await step(file, 'concept-cards', deps);
  assert.equal(r.ok, false);
  assert.match(r.message, /Account Manager.*stock list is not theirs/);
  assert.ok(!read(file).signed.includes('concept-cards'));
  // the file holds no number of its own: the row names the caller's
  const [row] = read(file).approvals.filter((x) => x.kind === 'held');
  assert.equal(row.order, 'job-1');
});

test('five pictures pass, and the order is ready to be picked from',
  async () => {
    const file = cardOrder();
    const { deps } = standInDeps(file);
    await step(file, 'concept-cards', deps);
    const r = await step(file, 'card-preview', deps);
    assert.equal(r.ok, true, r.message);
    const o = read(file);
    assert.equal(o.pictures, 5);
    assert.equal(o.shortlist.length, 5);
    assert.ok(o.signed.includes('card-preview'));
  });

test('a resumed run files the same fields for a passed picture',
  async () => {
    const file = cardOrder();
    const { deps } = standInDeps(file);
    await step(file, 'concept-cards', deps);
    await step(file, 'card-preview', deps);
    const doc = () => read(path.join(path.dirname(file), 'docs',
      'card-preview.json'));
    const first = doc().cards.map((c) => Object.keys(c).sort());
    await cardPicturesStep({ file, deps, jobNumber: 'C-0001-J001' });
    assert.deepEqual(doc().cards.map((c) => Object.keys(c).sort()), first);
  });

test('a failed picture is retried alone, then held', async () => {
  const file = cardOrder();
  const { deps, calls } = standInDeps(file, { failImageFor: 0 });
  await step(file, 'concept-cards', deps);
  const before = calls.filter((c) => c === 'image').length;
  const r = await step(file, 'card-preview', deps);
  assert.equal(r.ok, false);
  assert.match(r.message, /card-/);
  const images = calls.filter((c) => c === 'image').length - before;
  // 4 pass at once; the failing one: two paid pictures in all (4k)
  assert.equal(images, 4 + 2);
  await step(file, 'card-preview', deps);
  assert.equal(calls.filter((c) => c === 'image').length - before,
    images, 'a held picture is not bought again');
});

test('a card out of tries is read again only on a release of its ruling',
  async () => {
    const file = cardOrder();
    const { deps, calls } = standInDeps(file, { failImageFor: 0 });
    await step(file, 'concept-cards', deps);
    await step(file, 'card-preview', deps);
    const out = path.join(path.dirname(file), 'docs', 'card-preview');
    const [card] = read(path.join(path.dirname(file), 'docs',
      'card-preview.json')).cards.filter((c) => c.outcome === 'held');
    const talks = path.join(out, `talks-${card.card}.json`);
    fs.writeFileSync(path.join(out, 'tries.json'),
      JSON.stringify({ [card.card]: 3 }));
    const run = () => cardPicturesStep({ file, deps, jobNumber: 'job-1' });
    const asks = () => calls.filter((c) => c === 'ask').length;
    let before = asks();
    await run();
    assert.equal(asks(), before, 'three tries: nothing is asked');
    // ruled against and released, the yes still owed
    const [t] = read(talks);
    fs.writeFileSync(talks, JSON.stringify([{ ...t, stands: false,
      state: 'answered', acted: undefined, turns: [...t.turns,
        { by: 'managing-director', kind: 'ruling', text: 'Fix it.',
          at: new Date().toISOString() },
        { by: 'account-manager', kind: 'event', released: true,
          text: 'Try again.', at: new Date().toISOString() }] }]));
    before = asks();
    await run();
    assert.ok(asks() > before, 'the release started nothing');
  });

test('the concept is written for the picked card only', async () => {
  const file = cardOrder();
  const { deps, expanded } = standInDeps(file);
  await step(file, 'concept-cards', deps);
  await step(file, 'card-preview', deps);
  const o = read(file);
  const pick = o.shortlist[2];
  fs.writeFileSync(file, JSON.stringify({ ...o, picks: [{ pick }] }));
  const r = await step(file, 'website-concept', deps);
  assert.equal(r.ok, true, r.message);
  assert.deepEqual(expanded, [pick]);
  const rec = read(file).records.at(-1);
  assert.equal(read(rec.files[0]).body.landingConcepts[0].id, pick);
});

test('with no expander joined the step waits and says so', async () => {
  const file = cardOrder();
  const { deps } = standInDeps(file);
  delete deps.expand;
  await step(file, 'concept-cards', deps);
  await step(file, 'card-preview', deps);
  const o = read(file);
  fs.writeFileSync(file, JSON.stringify({ ...o, picks: [{ pick:
    o.shortlist[0] }] }));
  const r = await step(file, 'website-concept', deps);
  assert.equal(r.ok, false);
  assert.match(r.message, /expand/);
});

test('a step out of turn is refused', async () => {
  const file = cardOrder();
  const { deps } = standInDeps(file);
  const r = await step(file, 'card-preview', deps);
  assert.equal(r.ok, false);
});

test('a step\'s record carries the talks of its work', async () => {
  const file = cardOrder();
  const { deps } = standInDeps(file, { failImageFor: -1 });
  await step(file, 'concept-cards', deps);
  const docs = path.join(path.dirname(file), 'docs');
  const talk = { id: 'x', state: 'confirmed', turns: [] };
  const shown = read(path.join(docs, 'concept-cards.json')).shown;
  fs.mkdirSync(path.join(docs, 'card-preview'), { recursive: true });
  fs.writeFileSync(path.join(docs, 'card-preview',
    `talks-${shown[0]}.json`), JSON.stringify([talk]));
  await step(file, 'card-preview', deps);
  const rec = (name) => read(file).records.find((r) => r.artifact === name);
  assert.deepEqual(rec('card-preview').talks, [talk]);
  assert.deepEqual(rec('concept-cards').talks,
    read(path.join(docs, 'concept-cards.json')).talks);
});
