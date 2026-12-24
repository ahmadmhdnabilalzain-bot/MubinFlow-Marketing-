// A film is prepared before any request (LEDGER 5at): each missing part
// of the prepared list refuses the film before any paid call, and the
// method guide reaches the writers and judges. Nothing is sent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { paidCalls } from './lib/social-genfilm-calls.mjs';
import { forCall } from './lib/actions.mjs';
import { craftFor } from './lib/craft-handover.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { makeGenFilm } from './lib/social-genfilm.mjs';
import { readRecord, unbacked }
  from './lib/social-genfilm-models.mjs';
import { PREPARED } from './lib/social-genfilm-prepared.mjs';
import { filedTake, wholeList, keptRecord }
  from './lib/genfilm-prepared-kit.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'prep-'));
const PAID = ['portrait', 'speech', 'shot', 'music'];
/** The real gate: the fake ports without their `prepared` door, and a
 * copy of the model record so a test never writes the repository's. */
const real = (log, dir) => {
  const modelRecord = path.join(dir, 'record.json');
  if (!fs.existsSync(modelRecord)) keptRecord(modelRecord);
  return { ...fakePorts(log), prepared: undefined, modelRecord };
};
// Muse makes 4 s at least, so both shots are 4 s here
const FILM = { ...SPOKEN, shots: SPOKEN.shots.map((s) => ({ ...s,
  seconds: 4 })) };

async function make(prepared, { film = FILM, dir = tmp(), approved,
  take = true } = {}) {
  if (take) {
    for (const f of ['test.mp4']) fs.writeFileSync(path.join(dir, f), 'x');
    if (!fs.existsSync(path.join(dir, 'p1-made-parts.json'))) filedTake(dir);
  }
  const log = [];
  const r = await makeGenFilm({ w: { film: { ...film, prepared } },
    plate: Buffer.from('p'), id: 'p1', dir, d: real(log, dir), approved });
  return { r, dir, log, paid: log.filter((l) => PAID.includes(l.name)) };
}
const whole = () => {
  const dir = tmp();
  return { dir, list: wholeList(dir) };
};

test('a whole list lets the film be made, each shot on its model', async () => {
  const { dir, list } = whole();
  const { r, log } = await make(list, { dir });
  assert.equal(r.error, undefined);
  assert.deepEqual(log.filter((l) => l.name === 'shot').map((l) =>
    l.arg.model), ['muse_video_2_0', 'muse_video_2_0']);
  assert.equal(r.shots[0].modelReason, 'no face in question');
});

for (const part of PREPARED) {
  test(`a missing ${part} refuses the film before any paid call`,
    async () => {
      const { dir, list } = whole();
      delete list[part];
      const { r, paid } = await make(list, { dir,
        take: part !== 'testTake' });
      assert.match(r.error, part === 'testTake' ? /testTake/
        : new RegExp(`no ${part}\\b`));
      assert.equal(r.unprepared, true);
      assert.deepEqual(paid, []);
      const filed = JSON.parse(fs.readFileSync(path.join(dir,
        r.prepared), 'utf8'));
      assert.ok(filed.missing.some((m) => m.includes(part)));
    });
}

test('no list at all is refused, naming the parts', async () => {
  const { r, paid } = await make(undefined, { take: false });
  assert.match(r.error, /nothing paid was sent.*prepared list.*testTake/s);
  assert.deepEqual(paid, []);
});

test('a picture part must be a real file beside the piece', async () => {
  const { dir, list } = whole();
  list.cast[0].sheet = 'no-such.png';
  const { r } = await make(list, { dir });
  assert.match(r.error, /cast 1: sheet file no-such\.png is not on file/);
});

test('every shot has its line in the shot list', async () => {
  const { dir, list } = whole();
  list.shotList.pop();
  const { r } = await make(list, { dir });
  assert.match(r.error, /shotList has no line for shot s2/);
});

test('no people or no product is said on the list, never skipped',
  async () => {
    const { dir, list } = whole();
    const quiet = { shots: [{ scene: 'A tray of loaves', seconds: 4 }] };
    Object.assign(list, { cast: { none: 'no people' },
      clothes: { none: 'no people' }, props: { none: 'no product' } });
    list.shotList = list.shotList.slice(0, 1).map((e) => ({ ...e,
      refs: [{ name: 'place', job: 'the room' }] }));
    assert.equal((await make(list, { film: quiet, dir })).r.error,
      undefined);
    const spoken = await make(list, { dir });
    assert.match(spoken.r.error, /cast says no people but/);
  });

test('the writer cannot file the test take himself', async () => {
  const { dir, list } = whole();
  fs.writeFileSync(path.join(dir, 'test.mp4'), 'x');
  list.testTake = [{ files: [{ model: 'muse_video_2_0', file: 'test.mp4' }],
    pass: true, judged: 'fine' }];
  const { r, paid } = await make(list, { dir, take: false });
  assert.match(r.error, /testTake/);
  assert.deepEqual(paid, []);
});

test('one short test take once all else is on file and approved',
  async () => {
    const { dir, list } = whole();
    const first = await make(list, { dir, approved: true, take: false });
    const shots = first.paid.filter((l) => l.name === 'shot');
    assert.equal(shots.length, 1);
    assert.ok(shots[0].arg.seconds <= 5);
    assert.equal(first.paid.length, 1);
    assert.match(first.r.error, /waits for its verdict/);
    const second = await make(list, { dir, approved: true, take: false });
    assert.match(second.r.error, /verdict is not on file/);
    assert.deepEqual(second.paid, []);
  });

test('no test take before approval; a failed take allows one more',
  async () => {
    const { dir, list } = whole();
    const no = await make(list, { dir, take: false });
    assert.match(no.r.error, /not approved/);
    assert.deepEqual(no.paid, []);
    fs.writeFileSync(path.join(dir, 'test.mp4'), 'x');
    filedTake(dir, 'p1', { pass: false, judged: 'skin too clean' });
    const again = await make(list, { dir, approved: true, take: false });
    assert.equal(again.paid.length, 1);
  });

test('a cap holds no test take back before launch; it is counted',
  async () => {
    const { dir, list } = whole();
    const log = [];
    const d = real(log, dir);
    await makeGenFilm({ w: { film: { ...FILM, prepared: list } },
      plate: Buffer.from('p'), id: 'p1', dir, d, approved: true });
    assert.ok(log.some((l) => l.name === 'shot'));
    assert.ok(paidCalls(dir, 'p1').some((c) => c.what.startsWith(
      'test take') && c.usd > 0));
  });

const person = (list) => Object.assign(list.shotList[0], { person: true,
  framing: 'close-up', model: 'happy_wan', placement: 'left third',
  reason: 'the kept result for close-ups' });

test('a model with a kept matching result is allowed', async () => {
  const { dir, list } = whole();
  person(list);
  assert.equal((await make(list, { dir })).r.error, undefined);
});

test('a shot with neither a matching entry nor a test is refused',
  async () => {
    const { dir, list } = whole();
    Object.assign(list.shotList[0], { person: true, framing: 'wide' });
    const { r, paid } = await make(list, { dir });
    assert.match(r.error, /shot s1: nothing backs its model/);
    assert.deepEqual(paid, []);
  });

test('every shot names a model and a written reason', async () => {
  const { dir, list } = whole();
  delete list.shotList[0].reason;
  delete list.shotList[1].model;
  const { r } = await make(list, { dir });
  assert.match(r.error, /s1 has no written reason/);
  assert.match(r.error, /s2 names no film model/);
});

test('an unsettled person shot runs the test on both models, and the '
  + 'judged pair goes into the record', async () => {
  const { dir, list } = whole();
  Object.assign(list.shotList[0], { person: true, framing: 'wide',
    placement: 'centre' });
  const first = await make(list, { dir, approved: true, take: false });
  assert.deepEqual(first.paid.map((l) => l.arg.model), ['muse_video_2_0',
    'happy_wan']);
  const file = path.join(dir, 'p1-made-parts.json');
  const made = JSON.parse(fs.readFileSync(file, 'utf8'));
  Object.assign(made.testTake[0], { pass: true, judged: 'faces compared',
    moreReal: 'muse_video_2_0', judge: 'a reviewer' });
  fs.writeFileSync(file, JSON.stringify(made));
  const done = await make(list, { dir, approved: true, take: false });
  assert.equal(done.r.error, undefined);
  const rec = readRecord(path.join(dir, 'record.json'));
  assert.equal(rec.entries.at(-1).id, 'p1-test1');
});

test('the kept record holds only the one comparison really run', () => {
  const rec = readRecord();
  assert.deepEqual(rec.entries.map((e) => [e.id, e.moreReal, e.clips]),
    [['samurai-close-up', 'happy_wan', 1]]);
});

const METHOD = /## The prepared list/;
for (const id of ['film-script', 'film-shot', 'talking-person',
  'picture-person']) {
  for (const review of [false, true]) {
    test(`the method reaches the ${review ? 'judge' : 'writer'} of ${id}`,
      () => {
        const c = forCall({ declared: [id], review });
        assert.match(c.block, METHOD);
        assert.deepEqual(c.gaps.filter((g) => /film-method/.test(g.why)),
          []);
      });
  }
}

test('the loop\'s film craft pages carry the method', () => {
  for (const work of ['film-write', 'film-judge']) {
    assert.match(craftFor({ work, people: true }).text, METHOD, work);
  }
});

test('takes are made of three framings at most, and the count is shown',
  async () => {
    const { dir, list } = whole();
    Object.assign(list.shotList[0], { person: true, framing: 'wide',
      placement: 'centre' });
    fs.writeFileSync(path.join(dir, 'p1-made-parts.json'), JSON.stringify({
      testTake: ['medium', 'close-up', 'detail'].map((framing) => ({
        files: [], shot: { framing } })) }));
    const { r, paid } = await make(list, { dir, approved: true,
      take: false });
    assert.match(r.error, /3 framings at most, and 3 are used/);
    assert.deepEqual(paid, []);
  });

test('5av: no model is fixed to a kind of shot: a shot with no person on '
  + 'the default model needs a result on file too', async () => {
  const { dir, list } = whole();
  list.shotList.forEach((e) => { e.framing = 'wide'; });
  const { r, paid } = await make(list, { dir });
  assert.match(r.error, /shot s1: nothing backs its model/);
  assert.match(r.error, /shot s2: nothing backs its model/);
  assert.deepEqual(paid, []);
});

test('5av: a shot only one model can make needs no comparison', () => {
  const shots = [{ shot: 's1', framing: 'wide', model: 'happy_wan' }];
  const open = (plan) => unbacked(shots, plan, { entries: [] });
  assert.deepEqual(open([{ id: 's1', seconds: 3 }]), []);
  assert.deepEqual(open([{ id: 's1', seconds: 5, end: 'plate' }]), []);
  assert.deepEqual(open([{ id: 's1', seconds: 5 }]), ['s1']);
});
