// One path for every card order (LEDGER 4yg, 4yc): the pick made on the
// card is read in both forms and never asked again, and the pictures
// step is filled by code at USD 0 with the picture the client saw.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { runCardStep } from './lib/card-steps.mjs';
import { cardOrder, standInDeps } from './lib/card-steps-testkit.mjs';
import { docProblems, reviewOf } from './lib/make-concept.mjs';
import { conceptReviewProblems } from './lib/step-loop.mjs';
import { recordProblems } from './lib/visual-flow-records.mjs';
import { expandShared } from './lib/concept-expand.mjs';
import { expandViaFlow } from './lib/card-expand-live.mjs';
import { cardNext, onCardPath } from './lib/card-path.mjs';
import { pickedIdOf } from './lib/concept-set.mjs';
import { takeLockedPick } from './lib/pick-lock.mjs';
import { copyHero } from './lib/website-build-maker.mjs';
import { runBound } from './lib/website-steps.mjs';
import { main, refusals } from './visual-flow.mjs';
import { tsImport } from 'tsx/esm/api';

const { MarketingWebsiteConceptPictures } = await tsImport(
  '../packages/contract/src/index.ts', import.meta.url);

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, v) => fs.writeFileSync(f, JSON.stringify(v));
const step = (file, name, deps) => runCardStep(name, { file, deps,
  jobNumber: 'job-1' });
const AT = '2026-12-21T10:00:00+04:00';
const concept = (id) => ({ id, centralIdea: 'one idea', headline: 'H / ع',
  layout: ['hero', 'proof', 'action'], palette: ['112233', 'FFFFFF'] });

/** An order whose cards are shown, and the pick record of its app. */
async function shown() {
  const file = cardOrder({ client: 'acme' });
  const { deps, calls } = standInDeps(file);
  deps.expand = async ({ pick }) => ({ concept: concept(pick),
    costUsd: 0, model: 'stand-in' });
  await step(file, 'concept-cards', deps);
  await step(file, 'card-preview', deps);
  const list = read(file).shortlist;
  const rec = { pick: list[1], order: [list[1], ...list.filter((x) => x
    !== list[1])], comments: '', by: { name: 'Sara' }, lockedAt: AT };
  return { file, deps, calls, rec, id: list[1] };
}

test('the app pick is read by the one reader, on card orders only', () => {
  const picks = [{ pick: 'card-a' }];
  assert.equal(pickedIdOf({ conceptPath: 'cards', picks }), 'card-a');
  assert.equal(pickedIdOf({ picks }), null);
  assert.equal(onCardPath({ ownerPick: { card: { id: 'card-a' } } }), true);
  const next = cardNext({ ownerPick: { card: { id: 'card-a' } },
    signed: ['client-brief'] });
  assert.equal(next.step, 'website-concept');
});

test('a locked app pick is stored as the card pick, once', async () => {
  const { file, rec, id } = await shown();
  assert.equal(takeLockedPick(file, rec, AT).status, 'taken');
  const o = read(file);
  assert.equal(o.ownerPick.card.id, id);
  assert.match(o.ownerPick.card.picture, /^sha256:/);
  assert.equal(o.picks.length, 1);
  assert.equal(takeLockedPick(file, rec, AT).status, 'had');
});

test('another card is never written over the pick', async () => {
  const { file, rec, deps } = await shown();
  takeLockedPick(file, rec, AT);
  const other = read(file).shortlist.find((x) => x !== rec.pick);
  const r = await expandViaFlow({ pick: other, file, jobNumber: 'j' },
    { main: async () => assert.fail('no flow call') });
  assert.equal(r.ok, false);
  assert.match(r.message, /already picked/);
  assert.equal(read(file).ownerPick.card.id, rec.pick);
  assert.ok(deps);
});

/** Through the pick and the concept, up to the pictures step. */
async function toPictures() {
  const s = await shown();
  takeLockedPick(s.file, s.rec, AT);
  await step(s.file, 'website-concept', s.deps);
  return s;
}

test('code fills the pictures at USD 0 with the seen picture', async () => {
  const { file, deps, calls, id } = await toPictures();
  const before = calls.length;
  assert.equal(cardNext(read(file)).step, 'website-concept-pictures');
  const r = await step(file, 'website-concept-pictures', deps);
  assert.equal(r.ok, true, r.message);
  assert.equal(calls.length, before, 'no picture, no model call');
  const o = read(file);
  const rec = o.records.at(-1);
  assert.equal(rec.costUsd, 0);
  assert.equal(rec.model, 'code');
  const doc = read(rec.files[0]);
  assert.equal(doc.body.cardPick.picture.sha256, o.ownerPick.card.picture);
  assert.ok(doc.body.cardPick.picture.fixes);
  assert.deepEqual(doc.body.concepts.map((c) => c.id), [id]);
  assert.equal(doc.body.ranking, undefined);
  assert.equal(MarketingWebsiteConceptPictures.safeParse(doc).success, true);
  assert.equal(o.picks.length, 1);
  assert.equal(cardNext(o).step, 'website-visuals');
});

test('no filling before the concept is signed', async () => {
  const { file, deps, rec } = await shown();
  takeLockedPick(file, rec, AT);
  const r = await step(file, 'website-concept-pictures', deps);
  assert.equal(r.ok, false);
});

test('a changed picture is not filed', async () => {
  const { file, deps } = await toPictures();
  fs.appendFileSync(path.resolve(read(file).ownerPick.card.pictureFile), 'x');
  const r = await step(file, 'website-concept-pictures', deps);
  assert.equal(r.ok, false);
  assert.match(r.message, /changed/);
});

test('the card picture never goes on the built site', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'hero-'));
  const doc = path.join(out, 'website-concept-pictures.json');
  write(doc, {});
  const order = { records: [{ artifact: 'website-concept-pictures',
    files: [doc] }] };
  assert.equal(copyHero(order, out, 'Acme'), null);
});

test('the command line and the engine fill it by the same code',
  async () => {
    const a = await toPictures();
    const lines = [];
    const log = console.log;
    console.log = (...x) => lines.push(x.join(' '));
    try {
      await main(['make', a.file, 'website-concept-pictures']);
    } finally { console.log = log; }
    assert.ok(!process.exitCode, lines.join('\n'));
    assert.equal(read(a.file).records.at(-1).costUsd, 0);
    const b = await toPictures();
    const r = await runBound('website-concept-pictures', { file: b.file,
      flow: { main }, jobNumber: 'job-1', makers: {
        'website-concept-pictures': () => assert.fail('a paid picture') } });
    assert.equal(r.ok, true, r.message);
  });

test('a pick with no fixes gives the writer no empty rule', () => {
  const order = { ownerPick: { card: { id: 'card-a', fixes: {} } } };
  const text = expandShared(order, {}, {}, {});
  assert.doesNotMatch(text, /menu is exactly|Never write|Fixes the/);
  const some = expandShared({ ownerPick: { card: { id: 'card-a',
    fixes: { menu: ['Home'], banned: ['Pricing'] } } } }, {}, {}, {});
  assert.match(some, /menu is exactly: Home/);
  assert.match(some, /Never write Pricing/);
});

test('a client job\'s writer is told to file a client review', () => {
  assert.deepEqual(reviewOf(undefined, undefined, 'client'),
    { job: 'client', shownToClient: false });
  assert.deepEqual(conceptReviewProblems({ conceptReview:
    reviewOf(undefined, undefined, 'client') }, 'client'), []);
  assert.equal(reviewOf('b.json', undefined, 'agency-only').job,
    'agency-only');
});

test('one picked card is asked for no bench of five', () => {
  const bench = (o) => docProblems({ landingConcepts: [] }, o, undefined)
    .filter((p) => /bench/.test(p));
  const order = { job: 'client', signed: [] };
  assert.equal(bench(order).length, 1);
  assert.deepEqual(bench({ ...order,
    ownerPick: { card: { id: 'card-a', fixes: {} } } }), []);
});

test('a card order files its work with no business read', () => {
  const asked = (order) => refusals({ signed: [], records: [], ...order },
    { artifact: 'website-concept', kind: 'make' }, undefined, [], undefined,
    {}).filter((p) => /business read/.test(p));
  assert.ok(asked({}).length > 0);
  assert.deepEqual(asked({ ownerPick: { card: { id: 'card-a',
    fixes: {} } } }), []);
});

test('the make gate asks a card order for no business read', () => {
  const asked = (order) => recordProblems(order,
    [{ artifact: 'website-concept', kind: 'make' }], new Set())
    .filter((p) => /business read/.test(p));
  assert.ok(asked({}).length > 0);
  assert.deepEqual(asked({ ownerPick: { card: { id: 'card-a' } } }), []);
});
