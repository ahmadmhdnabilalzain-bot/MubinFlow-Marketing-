// The whole road of a tool's held row: the tool files it, the host reads it
// and raises one alarm a row, the answer reopens that talk, once, and the
// step runs again. The seats are stand-ins; the rest is the real code.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { heldTalk, world, WORDS } from './lib/held-testkit.mjs';
import { holdRuled } from './lib/floor-hold.mjs';
import { fileHeld, fileHeldIn } from './lib/held-file.mjs';
import { heldRow } from './lib/held-row.mjs';
import { talkShelf } from './lib/talk-shelf.mjs';
import { held } from './lib/talk-ruling.mjs';
import { keepJson, readKept } from './lib/talks.mjs';

const WHY = 'The writer was out on both tries';
const said = (t) => t.turns.some((x) => x.text === WORDS);

/** A talk held in the order's folder, told on the approval road. */
const toolTalk = async (w, id = 'copy-review:1') => {
  const file = path.join(w.dir, 'docs', `${id.replace(':', '-')}.json`);
  keepJson(file, { talks: [await heldTalk(id)] });
  // a talk's own row names its talk (talk-row.mjs): words release it
  fileHeld(w.order, { order: 'WL-15', matter: id, seat: 'copywriter',
    why: WHY, talk: id });
  return () => readKept(file).talks[0];
};

test('a tool talk: one alarm, released once, the step run again',
  async () => {
    const w = world();
    let talk;
    w.step(async () => { talk ??= await toolTalk(w); });
    assert.equal(await w.tick(0), 'held');
    const [a, ...more] = await w.alarms();
    assert.equal(more.length, 0);
    assert.match(a.figures, /writer was out/);
    assert.equal(await w.tick(1), 'held');
    assert.equal(w.runs(), 1);
    assert.equal(await w.answer(a.subject), true);
    w.step(async () => {});
    await w.tick(2);
    assert.equal(w.runs(), 2);
    assert.ok(!held(talk()) && said(talk()));
    assert.equal((await w.alarms()).length, 1);
    assert.equal(w.rows().length, 0);
  });

/** The newest reason the held row gives. */
const WHY_NOW = (w) => w.rows().at(-1).why;

test('held again reopens its own row; two rows are two', async () => {
  const w = world();
  w.step(async () => {
    await toolTalk(w);
    await toolTalk(w, 'copy-review:2');
  });
  await w.tick(0);
  const first = await w.alarms();
  assert.equal(first.length, 2);
  await w.answer(first[0].subject);
  assert.equal(await w.tick(1), 'held');
  assert.equal(w.runs(), 1);
  await w.answer(first[1].subject);
  w.step(async () => { await toolTalk(w); });
  assert.equal(await w.tick(2), 'held');
  assert.equal(w.runs(), 2);
  // the first talk's one row is open again, counted, with the newest reason
  const after = await w.alarms();
  assert.equal(after.length, 2);
  const open = after.filter((a) => !a.answer && !a.closedAt);
  assert.deepEqual(open.map((a) => a.subject), [first[0].subject]);
  assert.match(open[0].figures, /Answered before: /);
  assert.ok(open[0].figures.includes(WHY_NOW(w)));
});

/** A floor piece held: the talk on its shelf, filed by the floor's own
 * writer with its verdict file. */
const floorPiece = async (w) => {
  const out = path.join(w.jobs, 'internal', 'WL-15', 'floor',
    'logo.verdict.json');
  keepJson(out, { jobNumber: 'WL-15', talk: { id: 'floor:logo' },
    orderFile: w.order });
  talkShelf(path.dirname(out)).put(await heldTalk('floor:logo'));
  holdRuled({ out, job: 'WL-15', kind: 'logo', subject: 'the mark' },
    { id: 'floor:logo' });
  return () => talkShelf(path.dirname(out)).get('floor:logo');
};

test('a floor piece: released by its verdict, its maker asked',
  async () => {
    let asked = 0;
    const w = world({ take: async () => {
      asked += 1;
      return { takes: true, words: 'I will draw it again.' };
    } });
    let talk;
    w.step(async () => { talk ??= await floorPiece(w); });
    assert.equal(await w.tick(0), 'held');
    await w.answer((await w.alarms())[0].subject);
    w.step(async () => {});
    await w.tick(1);
    assert.equal(asked, 1);
    assert.ok(!held(talk()) && said(talk()));
    assert.equal(w.rows().length, 0);
  });

test('a floor piece its maker still refuses reopens its row',
  async () => {
    const w = world({ take: async () => ({ takes: false,
      words: 'I will not draw it.' }) });
    let talk;
    w.step(async () => { talk ??= await floorPiece(w); });
    await w.tick(0);
    await w.answer((await w.alarms())[0].subject);
    w.step(async () => {});
    assert.equal(await w.tick(1), 'held');
    assert.ok(held(talk()));
    const [row, ...more] = await w.alarms();
    assert.equal(more.length, 0);
    assert.ok(!row.answer && !row.closedAt);
    assert.match(row.figures, /Answered before: /);
    assert.ok(row.figures.includes(WHY_NOW(w)));
  });

test('a people picture held in the job folder', async () => {
  const w = world();
  const dir = path.join(w.jobs, 'internal', 'WL-15', 'people');
  const file = path.join(dir, 'talks.json');
  w.step(async () => {
    if (fs.existsSync(file)) return;
    keepJson(file, { talks: [await heldTalk('WL-15/people-ab#2')] });
    keepJson(path.join(dir, 'held.json'), [heldRow({ order: 'WL-15',
      matter: 'WL-15/people-ab', seat: 'quality-reviewer', why: WHY,
      at: '2026-12-21T07:00:00Z' })]);
  });
  assert.equal(await w.tick(0), 'held');
  await w.answer((await w.alarms())[0].subject, true);
  w.step(async () => {});
  await w.tick(1);
  const t = readKept(file).talks[0];
  assert.ok(!held(t) && said(t));
  assert.equal(w.rows().length, 0);
});

test('a social row does not hold a website order', async () => {
  const w = world();
  const file = path.join(w.jobs, 'internal', 'WL-15', 'people',
    'held.json');
  const social = heldRow({ order: 'SM-2', matter: 'post:1',
    seat: 'quality-reviewer', why: WHY, at: '2026-12-21T07:00:00Z' });
  w.step(async () => {
    keepJson(file, [social]);
    fileHeld(w.order, { order: 'SM-2', matter: 'post:2',
      seat: 'copywriter', why: WHY });
  });
  assert.notEqual(await w.tick(0), 'held');
  assert.equal((await w.alarms()).length, 0);
  assert.equal(w.rows().length, 2);
});

test('a row that names no order is refused where it is written', () => {
  const w = world();
  assert.throws(() => heldRow({ order: null, matter: 'made:x',
    seat: 'creative-director', why: WHY, at: '2026-12-21T07:00:00Z' }),
  /names no order/);
  const bare = path.join(w.jobs, 'bare');
  assert.throws(() => fileHeldIn(bare, { matter: 'made:x',
    seat: 'creative-director', why: WHY }), /names no order/);
  assert.ok(!fs.existsSync(path.join(bare, 'held.json')));
});

test('a row filed in any folder of the order holds it', async () => {
  const w = world();
  w.step(async () => { fileHeldIn(path.join(w.dir, 'shelf'),
    { order: 'WL-15', matter: 'made:x', seat: 'creative-director',
      why: WHY }); });
  assert.equal(await w.tick(0), 'held');
  assert.equal((await w.alarms()).length, 1);
});
