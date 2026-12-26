// The flow makes what a film must have before it is shot (W-FILM-PARTS):
// the producer's list, judged pictures, the judged test take and the
// Blender blocking, one test a point. Every door is a fake.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { forCall } from './lib/actions.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { partsDoors, textList } from './lib/genfilm-parts-kit.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { keptRecord } from './lib/genfilm-prepared-kit.mjs';
import { paidCalls } from './lib/social-genfilm-calls.mjs';
import { PREPARED, readMade, madeFile }
  from './lib/social-genfilm-prepared.mjs';
import { partsCost } from './lib/social-genfilm-parts.mjs';
import { heldError, heldRow } from './lib/held-row.mjs';
import { blockingSpec, boxesObj }
  from './lib/social-genfilm-block.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'parts-'));
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((s) => ({ ...s,
  seconds: 4 })) };

async function make({ film = FILM, dir = tmp(), doors = {}, budget,
  files, approved = true } = {}) {
  const log = [];
  const modelRecord = path.join(dir, 'record.json');
  if (!fs.existsSync(modelRecord)) keptRecord(modelRecord);
  const base = fakePorts(log);
  const d = { ...base, prepared: undefined, modelRecord,
    ...(budget ? { budget: async () => budget } : {}),
    parts: partsDoors(log, { list: textList(dir), ...doors }) };
  const r = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir, d, files, approved });
  const count = (n) => log.filter((l) => l.name === n).length;
  return { r, dir, log, count, made: readMade(madeFile(dir, 'p1')) };
}

test('4k: a part held past its takes ends the run, not the film only',
  async () => {
    const held = heldError(heldRow({ order: 'J-9', matter: 'm', seat: 's',
      why: 'the cast is held', at: '2026-12-25T00:00:00.000Z' }));
    await assert.rejects(make({ doors: { picture: () => {
      throw held;
    } } }), /The cast is held\./);
  });

const refused = () => ({ believed: false, change: 'the hand is wrong' });
/** Runs one film three times over; gives the runs and the pictures paid. */
async function thrice(doors) {
  const dir = tmp();
  const runs = [];
  let paid = 0;
  for (let n = 0; n < 3; n += 1) {
    const got = await make({ dir, doors });
    paid += got.count('picture');
    runs.push(got);
  }
  return { runs, paid, dir };
}

test('4k: two takes of one picture in all runs, then held with why',
  async () => {
    const { runs, paid } = await thrice({ judge: refused });
    // the lead's three candidates, two takes each
    assert.equal(paid, 6);
    for (const { r } of runs) assert.match(r.error, /the hand is wrong/);
  });

test('4k: a take is counted before it is paid: a crash gives none back',
  async () => {
    const { paid, runs } = await thrice({ picture: () => {
      throw new Error('the provider went away');
    } });
    // the third run goes on to the second candidate, not a third take
    assert.equal(paid, 3);
    assert.deepEqual(Object.values(runs.at(-1).made.takes).map((t) => t.n),
      [2, 1]);
  });

/** The people talks of a picture ruled against, with `rows` released. */
let used = 0;
const ruledTalk = (rows) => ({ spend: () => used++ < rows,
  lifted: () => undefined, heard: async () => 'Show one hand only.',
  gate: () => ({ order: 'Show one hand only.', releases: rows,
    how: 'a person releases one take' }), told: () => null,
  spent: async () => 'Show one hand only.',
  ruledOn: () => ({ stands: false, words: 'Show one hand only.' }) });

test('4k: a release buys one take, under the ruling\'s words', async () => {
  const dir = tmp();
  const bought = [];
  const doors = (rows) => ({ judge: refused, talk: ruledTalk(rows),
    picture: (a) => { bought.push(a.prompt); } });
  await make({ dir, doors: doors(0) });
  const held = bought.length;
  const { r } = await make({ dir, doors: doors(1) });
  assert.equal(bought.length, held + 1);
  assert.match(bought.at(-1), /Show one hand only\./);
  assert.match(r.error, /Show one hand only/);
});

test('an approved script goes by itself to a filmed film', async () => {
  const { r, made, count } = await make();
  assert.equal(r.error, undefined);
  assert.equal(count('write'), 1);
  // one lead: three faces and one choice, four more views of that face;
  // a place; a prop's angles
  assert.equal(count('picture'), 3 + 4 + 1 + 3);
  assert.equal(count('choose'), 1);
  assert.equal(made.testTake.at(-1).pass, true);
  for (const part of PREPARED) assert.ok(part in made, part);
});

test('the list goes back twice with the faults, then holds', async () => {
  const bad = textList(tmp());
  delete bad.look;
  const { r, log, count } = await make({ doors: { list: bad } });
  assert.equal(r.unprepared, true);
  assert.match(r.error, /look/);
  assert.equal(count('write'), 3);
  assert.match(log.filter((l) => l.name === 'write')[1].arg, /no look/);
  assert.equal(count('picture'), 0);
});

test('the writer cannot file its own pictures or take', async () => {
  const list = textList(tmp(), { testTake: [{ pass: true }] });
  list.cast[0].sheet = 'mine.png';
  const { made } = await make({ doors: { list } });
  assert.notEqual(made.cast[0].sheet, 'mine.png');
  assert.equal(made.testTake.length, 1);
});

test('a failed picture is made again with the fault named', async () => {
  let n = 0;
  const { r, log } = await make({ doors: { judge: (a) => (
    a.kind === 'place' && ++n === 1
      ? { believed: false, change: 'the floor repeats' }
      : { believed: true }) } });
  assert.equal(r.error, undefined);
  const places = log.filter((l) => l.name === 'picture'
    && l.arg.kind === 'place');
  assert.equal(places.length, 2);
  assert.match(places[1].arg.prompt, /the floor repeats/);
});

test('a picture that fails three times holds, naming it', async () => {
  const { r, count } = await make({ doors: { judge: (a) => (
    { believed: a.kind !== 'place', change: 'flat light' }) } });
  assert.equal(r.unprepared, true);
  assert.match(r.error, /place "counter".*flat light/s);
  assert.equal(count('shot'), 0);
});

test('no picture asks for national dress or a flag', async () => {
  const { log } = await make();
  const pictures = log.filter((x) => x.name === 'picture');
  assert.ok(pictures.length > 0, 'no picture was asked for');
  for (const l of pictures) {
    assert.match(l.arg.prompt, /no national dress and no flag/);
  }
});

test('the client\'s own product comes from a photograph only', async () => {
  const list = textList(tmp());
  list.props[0].client = true;
  const { r, log } = await make({ doors: { list } });
  assert.equal(r.unprepared, true);
  assert.match(r.error, /ask the client for a photograph of loaf tray/);
  assert.ok(!log.some((l) => l.name === 'picture'
    && l.arg.kind === 'prop'));
});

test('a failed test take is taken once more, then holds', async () => {
  const { r, count } = await make({ doors: { verdict: () => (
    { pass: false, judged: 'the face drifts' }) } });
  assert.equal(r.unprepared, true);
  assert.equal(count('verdict'), 2);
  assert.match(r.error, /judged to fail/);
});

const moving = () => {
  const list = textList(tmp());
  list.shotList[0].blender = { clip: 'the camera tracks the counter' };
  list.shotList[0].camera = 'tracks along the counter';
  return list;
};

test('a shot that needs blocking asks Blender for it', async () => {
  const { r, log, made } = await make({ doors: { list: moving() } });
  assert.equal(r.error, undefined);
  assert.equal(log.filter((l) => l.name === 'scene').length, 1);
  assert.equal(made.shotList[0].blender.file, 'p1-block-s1.mp4');
});

test('no render machine holds the shot and says so', async () => {
  const { r, count } = await make({ doors: { list: moving(),
    scene: () => ({ held: 'no render machine is on' }) } });
  assert.equal(r.unprepared, true);
  assert.match(r.error, /shot s1.*no render machine is on/s);
  assert.equal(count('shot'), 0);
});

test('a cap holds no part back before launch; each is counted', async () => {
  const { r, count, dir } = await make({ budget: { capUsd: 0.25,
    spentUsd: 0.1 } });
  assert.equal(r.error, undefined);
  const pictures = paidCalls(dir, 'p1').filter((c) => / picture$/.test(c
    .what));
  assert.equal(pictures.length, count('picture'));
});

test('a take whose judge did not answer is judged again, not bought',
  async () => {
    const first = await make({ doors: { verdict: () => {
      throw new Error('the judge timed out'); } } });
    assert.match(first.r.error, /not judged: the judge timed out/);
    const again = await make({ dir: first.dir });
    assert.equal(first.count('shot') > 0, true);
    assert.equal(again.count('verdict'), 1);
    assert.ok(!again.log.some((l) => l.name === 'shot'
      && /^test/.test(l.arg.shot)));
  });

test('what was made is not made again', async () => {
  const first = await make({ doors: { verdict: () => (
    { pass: false, judged: 'x' }) } });
  const again = await make({ dir: first.dir });
  assert.equal(again.count('write'), 0);
  assert.equal(again.count('picture'), 0);
});

test('the parts of a 30 s film have a price', () => {
  const c = partsCost();
  // the take's blocking clip is billed too; worst: two takes a framing
  assert.deepEqual(c, { pictures: 20, usd: 5.56, worstUsd: 22.64 });
});

test('film-prepare opens the film method', () => {
  const got = forCall({ declared: ['film-prepare'] });
  assert.match(got.block, /film-method/);
});

test('a blocking scene is boxes and a camera move, a pose a frame', () => {
  const spec = blockingSpec({ scene: { name: 'b' }, seconds: 9,
    from: { position: [0, -4, 2], lookAt: [0, 0, 1] },
    to: { position: [0, -2, 2], lookAt: [0, 0, 1] } });
  assert.equal(spec.camera.views.length, 4 * 24);
  assert.deepEqual(spec.camera.views.at(-1).pose.position, [0, -2, 2]);
  assert.match(boxesObj([[0, 0, 1, 1, 1, 2]]), /^v /);
  assert.throws(() => boxesObj([[1, 2]]), /six numbers/);
});
