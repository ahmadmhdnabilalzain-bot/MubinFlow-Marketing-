// A piece made late, after the wish judge passed it, shows the same
// invented person as the others of its set.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';

const { makingDoors } = await import('./lib/social-order-making.mjs');

const scene = (what) => `A baker ${what} in a bright shop, one person, `
  + 'natural light, waist up';
const piece = (what, more = {}) => ({ kind: 'post', day: '2026-12-23',
  platform: 'instagram', caption: { en: 'x' }, picture: scene(what),
  design: { people: { dress: 'smart-modest' } }, ...more });

test('the late piece is edited from the set\'s first frame', async () => {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'late-'));
  const dir = path.join(jobs, 'pieces');
  fs.mkdirSync(dir);
  const said = { p1: piece('holding bread', { unmade: true }),
    p2: piece('at the oven') };
  for (const id of Object.keys(said)) {
    fs.writeFileSync(path.join(dir, `${id}.json`), '{}');
  }
  const first = Buffer.from('face-of-p2');
  fs.writeFileSync(path.join(dir, 'p2-art.png'), first);
  const calls = { make: [], edit: [] };
  const door = {
    make: async (i) => { calls.make.push(i);
      return { bytes: Buffer.from('new-face'), costUsd: 0.1 }; },
    edit: async (i) => { calls.edit.push(i);
      return { bytes: Buffer.from('same-face'), costUsd: 0.1 }; } };
  let pre;
  const doors = makingDoors({ jobsRoot: jobs, jobOf: () => 'INT-late',
    dir: () => dir, written: (_c, _o, id) => said[id],
    briefOf: async () => ({ business: 'Demo Bakery' }), peopleDoor: door,
    artOf: (_c, _o, id) => ({ bytes: fs.readFileSync(path.join(dir,
      `${id}-art.png`)), standIn: false }),
    picture: async (_c, _o, _id, _w, person) => { pre = person;
      return { bytes: person?.bytes ?? Buffer.alloc(0), files: ['p1.png'],
        standIn: false }; },
    asPiece: (id, _w, r) => ({ id, files: r.files }),
    madeFilm: async (_c, _o, _i, w) => ({ w }), samePicture: async () => {},
    keep: async () => {} });
  const made = await doors.late('c', 'o1', { id: 'p1' });
  assert.deepEqual(made.files, ['p1.png']);
  assert.equal(calls.make.length, 0, 'no new face is made');
  assert.equal(calls.edit.length, 1);
  assert.deepEqual(calls.edit[0].refs[0].bytes, first);
  assert.equal(String(pre.bytes), 'same-face');
});

const { scriptSeams } = await import('./lib/social-order-script.mjs');

test('a held film shows no script; judged, it shows its script only',
  async () => {
    const film = { kind: 'reel', day: '2026-12-23', platform: 'instagram',
      caption: { en: 'One. Two.' }, motion: { family: 'kinetic',
        props: { line: 'Fresh' } } };
    const held = await scriptSeams({ writeMonth: async () => ({
      made: [{ ...film, unmade: true }], people: {} }),
    keep: async () => {}, asPiece: (id) => ({ id, files: [] }) })
      .makePlan('c', 'o1', 1, '2026-12-21T08:00:00Z');
    assert.equal(held.ok, true, held.message);
    assert.equal(held.pieces[0].script, undefined);
    let made = 0;
    const doors = makingDoors({ written: () => ({ ...film, unmade: true }),
      keep: async () => {}, madeFilm: async () => { made += 1; },
      picture: async () => { made += 1; } });
    const late = await doors.late('c', 'o1', { id: 'p1' });
    assert.ok(late.script.en.length > 0);
    assert.equal(made, 0);
  });

const { withStopLook, stoppedNow, STOPPED } =
  await import('./lib/stop-look.mjs');

// two unmade pieces of a set; the fake picture door looks for a stop
// where the real paid door does: before anything goes out
function world(during = async () => {}, send) {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'late-'));
  const dir = path.join(jobs, 'pieces');
  fs.mkdirSync(dir);
  const said = { p1: piece('holding bread', { unmade: true }),
    p2: piece('at the oven', { unmade: true }) };
  for (const id of Object.keys(said)) {
    fs.writeFileSync(path.join(dir, `${id}.json`), '{}');
  }
  const n = { face: 0, sent: 0 };
  // make is a new face; edit keeps the one it is given
  const make = async () => { n.face += 1; await during();
    return { bytes: Buffer.from(`face-${n.face}`), costUsd: 0.1 }; };
  const edit = async (i) => { await during();
    return { bytes: i.refs[0].bytes, costUsd: 0.1 }; };
  const doors = makingDoors({ jobsRoot: jobs, jobOf: () => 'INT-late',
    dir: () => dir, written: (_c, _o, id) => said[id],
    briefOf: async () => ({ business: 'Demo Bakery' }),
    peopleDoor: { make, edit },
    artOf: (_c, _o, id) => ({ bytes: fs.readFileSync(path.join(dir,
      `${id}-art.png`)), standIn: false }),
    picture: async (_c, _o, id) => {
      if (send) await send(jobs);
      else if (await stoppedNow()) throw new Error(STOPPED);
      n.sent += 1;
      fs.writeFileSync(path.join(dir, `${id}-art.png`), 'art');
      return { bytes: Buffer.from('art'), files: [`${id}.png`],
        standIn: false }; },
    asPiece: (id, _w, r) => ({ id, files: r.files }),
    madeFilm: async (_c, _o, _i, w) => ({ w }), samePicture: async () => {},
    keep: async () => {} });
  return { doors, n };
}

test('a stop said while the person is made sends no picture', async () => {
  let stop = false;
  const x = world(async () => { stop = true; });
  const made = await x.doors.late('c', 'o1', { id: 'p1' },
    async () => stop);
  assert.equal(made, null);
  assert.equal(x.n.sent, 0);
});

test('two late pieces before either passed share one face', async () => {
  const x = world();
  await x.doors.late('c', 'o1', { id: 'p1' });
  await x.doors.late('c', 'o1', { id: 'p2' });
  assert.equal(x.n.sent, 2);
  assert.equal(x.n.face, 1);
});

test('two late pieces at once make the set\'s person once', async () => {
  const x = world();
  await Promise.all([x.doors.late('c', 'o1', { id: 'p1' }),
    x.doors.late('c', 'o1', { id: 'p2' })]);
  assert.deepEqual([x.n.sent, x.n.face], [2, 1]);
});

// the real paid door, with only the provider's send replaced
const media = await import('../packages/media-gen/src/index.ts');
const { injectGate, openGate } = await import('./lib/pre-make.mjs');
const { withUsage } = await import('./lib/usage.mjs');
injectGate(openGate());

function paidDoor() {
  const posts = [];
  const http = async (r) => { if (r.method === 'POST') posts.push(r.url);
    return { status: 400, headers: {}, body: Buffer.from('{}') }; };
  const send = (jobs) => withUsage({ job: 'INT-late' }, async () => {
    const got = await media.runFalOp({ client: 'agency', key: 'a:b', http,
      jobs: path.join(jobs, 'paid'), timeoutMs: 100, sleep: async () => {},
      planId: 'p', work: 'p1-picture', ceilings: {}, references: [],
      filmDelivery: 'inline' },
    media.planFalOp('nano_banana_3', 'generate', { prompt: 'a loaf' },
      { check: { notes: [], sections: [] } }));
    if (!got.ok) throw new Error(got.message);
  });
  return { send, posts };
}

test('the real door sends nothing once stop is said', async () => {
  for (const [stops, sent] of [[true, 0], [false, 1]]) {
    let stop = false;
    const door = paidDoor();
    const x = world(async () => { stop = stops; }, door.send);
    const made = await x.doors.late('c', 'o1', { id: 'p1' },
      async () => stop).catch((e) => e.message);
    assert.equal(door.posts.length, sent, String(made));
    if (stops) assert.equal(made, null);
  }
});
