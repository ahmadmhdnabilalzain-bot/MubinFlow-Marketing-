// The made parts reach every real shot (W-FILM-PARTS): each request
// carries the named files and the look; nothing is portrayed beside the
// sheet; the list reads as a director's; every paid call is counted.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { partsDoors, textList } from './lib/genfilm-parts-kit.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { keptRecord } from './lib/genfilm-prepared-kit.mjs';
import { madeFile, readMade } from './lib/social-genfilm-prepared.mjs';
import { paidCalls } from './lib/social-genfilm-calls.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'shots-'));
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((s) => ({ ...s,
  seconds: 4 })) };

async function make({ list, doors = {}, film = FILM, budget } = {}) {
  const dir = tmp();
  const log = [];
  const modelRecord = path.join(dir, 'record.json');
  keptRecord(modelRecord);
  const d = { ...fakePorts(log), prepared: undefined, modelRecord,
    ...(budget ? { budget: async () => budget } : {}),
    parts: partsDoors(log, { list: list ?? textList(dir), ...doors }) };
  const r = await makeGenFilm({ w: { film }, plate: Buffer.from('p'),
    id: 'p1', dir, d, approved: true });
  const shots = log.filter((l) => l.name === 'shot').map((l) => l.arg);
  return { r, dir, log, shots, real: shots.filter((s) =>
    !String(s.shot).startsWith('test')),
  made: readMade(madeFile(dir, 'p1')) };
}

test('every shot carries the made person, place and prop', async () => {
  const { r, real, log, made, dir } = await make();
  assert.equal(r.error, undefined);
  assert.equal(real.length, 2);
  const c = made.cast[0];
  for (const s of real) {
    for (const f of [c.sheet, c.views.threeQuarter, c.views.full,
      made.places[0].picture, made.props[0].pictures[0]]) {
      assert.ok(s.names.includes(f), `${s.shot} lacks ${f}`);
      const bytes = fs.readFileSync(path.join(dir, f));
      assert.ok(s.refs.some((x) => x.equals(bytes)));
    }
    assert.match(s.prompt, /Wears: dark shirt and apron/);
    assert.match(s.prompt, /Look: the window/);
    assert.match(s.prompt, /Ends:/);
    assert.equal(s.start, undefined);
  }
  assert.equal(log.filter((l) => l.name === 'portrait').length, 0);
});

test('a shot with blocking sends the clip to a model that takes it',
  async () => {
    const list = textList(tmp());
    list.shotList[0].blender = { clip: 'the path' };
    const { real } = await make({ list });
    assert.equal(real[0].fn, 'video-to-video');
    assert.ok(real[0].video);
    assert.match(real[0].prompt, /blocking/);
  });

test('a shot that names a part nobody made is refused unpaid', async () => {
  const list = textList(tmp());
  list.shotList[1].refs.push({ name: 'blue kettle', job: 'the kettle' });
  const { r, real } = await make({ list });
  assert.match(r.error, /blue kettle/);
  assert.equal(real.length, 0);
});

test('the person is separate pictures of one face', async () => {
  const { log } = await make();
  const cast = log.filter((l) => l.name === 'picture'
    && l.arg.kind === 'cast').map((l) => l.arg);
  assert.equal(cast.length, 3 + 4);
  assert.ok(cast.slice(3).every((a) => a.refs.length === 1));
});

test('a view a side looked at; a room prop is the room\'s', async () => {
  const list = textList(tmp());
  list.shotList[0].side = 'the oven wall';
  list.shotList[1].side = 'the window';
  list.props[0].room = true;
  const { made, log, real } = await make({ list });
  assert.equal(made.places[0].sides.length, 2);
  assert.ok(!log.some((l) => l.name === 'picture' && l.arg.kind === 'prop'));
  assert.ok(real[1].names.includes(made.places[0].sides[1].picture));
});

for (const [field, words] of [['end', /end state/], ['direction',
  /screen direction/], ['eyeline', /eyeline/]]) {
  test(`a shot without its ${field} goes back to the writer`, async () => {
    const list = textList(tmp());
    delete list.shotList[0][field];
    const { r } = await make({ list });
    assert.match(r.error, words);
  });
}

test('two actions in a shot, or no hardest shot, go back', async () => {
  const list = textList(tmp());
  list.shotList[0].action = 'he turns, then opens the door';
  list.shotList[1].hardest = false;
  const { r } = await make({ list });
  assert.match(r.error, /one action a shot/);
  assert.match(r.error, /hardest/);
});

test('the test take shows the hardest shot and tells why it failed',
  async () => {
    let n = 0;
    const { shots } = await make({ doors: { verdict: () => (++n === 1
      ? { pass: false, judged: 'the hands melt' }
      : { pass: true, judged: 'ok' }) } });
    const takes = shots.filter((s) => String(s.shot).startsWith('test'));
    assert.equal(takes.length, 2);
    assert.match(takes[0].prompt, /slides onto the counter/);
    assert.doesNotMatch(takes[0].prompt, /hands melt/);
    assert.match(takes[1].prompt, /refused: the hands melt/);
  });

test('no cap refusal; every paid call is counted first', async () => {
  const { r, dir } = await make({ budget: { capUsd: 0.01, spentUsd: 1 } });
  assert.equal(r.error, undefined);
  const calls = paidCalls(dir, 'p1');
  assert.ok(calls.some((c) => c.what.includes('cast')));
  assert.ok(calls.some((c) => c.what.includes('test take')));
  assert.ok(calls.some((c) => c.what === 'shot s2'));
  assert.ok(calls.length >= 3, 'cast, test take and shot are counted');
  assert.ok(calls.filter((c) => !c.what.startsWith('voice'))
    .every((c) => c.usd > 0));
  assert.ok(calls.some((c) => c.what === 'voice'));
  assert.equal(r.paidCalls.length, calls.length);
});

const lineCount = (file) => fs.readFileSync(new URL(file,
  import.meta.url), 'utf8').split('\n').length;

test('the film file is under 300 lines', () => {
  assert.ok(lineCount('./lib/social-genfilm.mjs') <= 300);
});

test('no shot is left that nothing can back', async () => {
  const list = textList(tmp());
  // s1 names the model the judge does not pick; s2 is another framing
  Object.assign(list.shotList[0], { person: true, model: 'happy_wan',
    framing: 'medium' });
  Object.assign(list.shotList[1], { person: true, framing: 'medium' });
  list.shotList.push({ ...list.shotList[1], shot: 's3', hardest: false,
    framing: 'close-up', blender: { none: 'locked' } });
  const film = { ...FILM, shots: [...FILM.shots, { scene: 'A hand sets a '
    + 'loaf on the counter', seconds: 4 }] };
  const { r, real, made, shots } = await make({ list, film,
    doors: { verdict: () => ({ pass: true, judged: 'ok',
      moreReal: 'muse_video_2_0' }) } });
  assert.equal(r.error, undefined);
  assert.equal(real.length, 3);
  assert.equal(made.shotList[0].model, 'muse_video_2_0');
  assert.match(made.shotList[0].reason, /test take/);
  assert.equal(made.testTake.length, 2);
  assert.equal(shots.filter((s) => String(s.shot) === 'test2').length, 2);
  // a take that passed is not told back as a refusal
  assert.ok(shots.filter((s) => s.shot === 'test2').every((s) =>
    !s.prompt.includes('refused')));
});

test('no old picture number is left in a shot with made files', async () => {
  const list = textList(tmp());
  list.cast.push({ ...list.cast[0], role: 'helper', lead: false });
  list.shotList[0].refs.unshift({ name: 'helper', job: 'the face' });
  const { r, real } = await make({ list, film: { ...FILM,
    place: 'the counter and its marble top' } });
  assert.equal(r.error, undefined);
  for (const s of real) {
    assert.doesNotMatch(s.prompt, /defines the layout/);
    // the speaker is image 1, whoever the list names first
    if (s.shot === 's1') assert.equal(s.names[0], 'p1-cast-1.png');
  }
});

test('with the reader joined, it judges the shots, not a word', async () => {
  const dir = tmp();
  const list = textList(dir);
  list.shotList[0].action = 'he turns, then nothing moves';
  const run = async (faults) => {
    const log = [];
    const modelRecord = path.join(tmp(), 'record.json');
    keptRecord(modelRecord);
    const d = { ...fakePorts(log), prepared: undefined, modelRecord,
      meaning: async (_kind, piece) => (piece.shotList ? faults : []),
      parts: partsDoors(log, { list }) };
    return makeGenFilm({ w: { film: FILM }, plate: Buffer.from('p'),
      id: 'p1', dir: tmp(), d, approved: true });
  };
  assert.doesNotMatch(String((await run([])).error), /one action a shot/);
  assert.match((await run(['the reader: two actions'])).error,
    /the reader: two actions/);
});
