// One opening note, the one the director's talk closed on, for the design
// and the build; and a refused studies talk leaves its held row.
import './lib/gate-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildMaker } from './lib/website-build-maker.mjs';
import { makersFor } from './lib/website-makers.mjs';
import { runBound } from './lib/website-steps.mjs';
import { stateOf } from './lib/website-state.mjs';
import { config, stepAsk } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { scratch } from './lib/interaction-testkit.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { pictureFingerprint } from './lib/card-pick.mjs';
import { openGate } from './lib/pre-make.mjs';
import { ARABIC_GATE, standInGate } from './lib/arabic-headlines.mjs';

const NEW = 'The frame opens on the first screen.';
const PLAN = 'press the frame';
const concept = { id: 'card-x', centralIdea: 'one idea', palette: ['112233'],
  layout: ['hero'], heroTreatment: 'glass', lookAndFeel: 'calm' };
const read = () => ({ body: { landingConcepts: [concept] } });
const planned = { ok: true, record: { calls: [] }, plan: {
  picked: 'i1', ideas: [{ id: 'i1', does: PLAN, answers: 'it opens',
    sources: [] }], plan: {}, tool: {}, parts: [], used: [],
  behaviours: [] } };
const YES = '{"settled":true,"words":"I take it."}';

/** `ruling(task)`: true where this talk is the one a manager rules on. */
function asks(tasks, ruling, taken = true) {
  const rest = stepAsk(async () => ({ text: 'I light it.', costUsd: 0 }));
  return async (r) => {
    tasks.push(r.task);
    const t = r.task;
    let text;
    if (t.includes('cannot stay as it is')) {
      // after a release the writer has to bring something further
      text = t.includes('Take the new one') ? `${NEW} Larger.` : NEW;
    }
    else if (t.includes('Confirm or not')) {
      text = JSON.stringify({ settled: taken, words: 'My answer.' });
    } else if (t.includes('"stands"')) text = ruled('Name it.', false);
    else if (t.includes('"confirmed"')) text = had('I have it.');
    else if (t.includes('"settled"')) {
      text = ruling(t) ? '{"settled":false,"words":"Which screen?"}' : YES;
    }
    return { model: 'claude-sonnet-5-6', costUsd: 0,
      ...(text === undefined ? await rest(r) : { text }) };
  };
}

const depsOf = (dir, ask) => ({ live: true, read, premake: openGate(),
  loop: config(false), jobsRoot: dir, ask, interaction: async () => planned,
  interact: async () => [], clip: async () => [], qa: async () => [] });

test('the builder reads the note the director rewrote, not the plan\'s',
  async (t) => {
    const { ctx, dir } = scratch(t);
    const wordmark = path.join(dir, 'wm.png');
    fs.writeFileSync(wordmark, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]));
    const tasks = [];
    const design = depsOf(dir, asks(tasks,
      (x) => x.includes('Your opening:')));
    await makersFor({ ...design, wordmark })['website-design']({ ...ctx })
      .catch(() => {});
    assert.ok(tasks.some((x) => x.includes(PLAN)), 'no note was talked');
    const built = [];
    await buildMaker(depsOf(dir, asks(built, () => false)))(ctx)
      .catch(() => {});
    const task = built.find((x) => x.includes('Build the page of this'));
    assert.ok(task, 'nothing was built');
    assert.ok(task.includes(NEW), 'the builder never read the new note');
    assert.ok(!task.includes(PLAN), 'the builder still reads the old');
  });

/** An order standing at the build, the build not yet made. */
function atBuild(t) {
  const { ctx, dir } = scratch(t);
  const [doc] = ctx.order.records[0].files;
  const filed = JSON.parse(fs.readFileSync(doc, 'utf8'));
  filed.body.landingConcepts[0].headline += ' / نظارات على مقاسك';
  fs.writeFileSync(doc, JSON.stringify(filed));
  // a picked card names its picture and that picture's print
  const shot = path.join(dir, 'card-x.png');
  fs.writeFileSync(shot, 'the picked picture');
  const order = { ...ctx.order, client: 'c', brand: { kind: 'existing' },
    orderId: 'o-1', orderVersion: 1, spend: { cap: 'none' },
    payments: [{ order: 'o-1', paid: true }],
    ownerPick: { card: { id: 'card-x', pictureFile: shot,
      picture: pictureFingerprint(shot) } },
    picks: [{ pick: 'card-x', order: ['card-x'], by: { role: 'owner' } }],
    signed: ['website-concept', 'website-concept-pictures',
      'website-visuals', 'website-design'],
    records: [...ctx.order.records, ...['council-record', 'concept-preview',
      'website-visuals', 'website-design']
      .map((artifact) => ({ artifact, kind: 'make' }))] };
  fs.writeFileSync(ctx.file, JSON.stringify(order));
  return { file: ctx.file, dir };
}

test('a refused studies talk leaves a held row, through runBound',
  async (t) => {
    const { file, dir } = atBuild(t);
    const read1 = () => JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(stateOf(read1()).step, 'website-build');
    const tasks = [];
    const ask = asks(tasks, (x) => x.includes('about to build'), false);
    const make = buildMaker({ ...depsOf(dir, ask),
      interaction: async () => planned });
    const r = await runBound('website-build', { file, jobNumber: 'j',
      flow: { main: async () => {} }, premake: openGate(),
      makers: { 'website-build': make, [ARABIC_GATE]: standInGate } });
    assert.equal(r.ok, false);
    assert.match(r.message, /opening talk is not confirmed/);
    const rows = (read1().approvals ?? []).filter((x) => x.kind === 'held');
    assert.equal(rows.length, 1, JSON.stringify(read1().approvals));
    assert.match(rows[0].why, /website-build/);
  });

/** The row back on the order: the run that closes the talk takes it off,
 * however it was released. */
const rowPut = (file, row) => {
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.writeFileSync(file, JSON.stringify({ ...order, approvals: [row] }));
};

const heldRows = (file) => (JSON.parse(fs.readFileSync(file, 'utf8'))
  .approvals ?? []).filter((x) => x.kind === 'held');

for (const [kind, about, step, mine] of [
  ['studies', 'about to build', 'website-build', (ctx, dir, ask) =>
    buildMaker(depsOf(dir, ask))(ctx)],
  ['design', 'Your opening:', 'website-design', (ctx, dir, ask) => {
    const wordmark = path.join(dir, 'wm.png');
    fs.writeFileSync(wordmark, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]));
    return makersFor({ ...depsOf(dir, ask), wordmark })['website-design']({
      ...ctx });
  }]]) {
  test(`${kind} talk: the row is filed when refused and taken off once`
    + ' the talk closes', async (t) => {
    let { ctx, dir } = scratch(t);
    const run = (taken) => mine(ctx, dir,
      asks([], (x) => x.includes(about), taken)).catch(() => {});
    await run(false);
    const [row, ...more] = heldRows(ctx.file);
    assert.equal(more.length, 0);
    assert.match(row.why, new RegExp(`^${step} is held: `, 'i'));
    // a run alone buys nothing more: the talk has spent its tries
    await run(true);
    assert.equal(heldRows(ctx.file).length, 1);
    await releaseRow(ctx.file, 'INT-ix', { matter: row.matter,
      words: 'Take the new one.', by: 'owner' }, {});
    // the next run is a new process: a copy of the job has no kept talks
    const next = fs.mkdtempSync(path.join(os.tmpdir(), 'one-note-'));
    fs.cpSync(dir, next, { recursive: true });
    ctx = { ...ctx, file: path.join(next, 'order.json') };
    dir = next;
    rowPut(ctx.file, row);
    await run(true);
    assert.deepEqual(heldRows(ctx.file), []);
  });
}
