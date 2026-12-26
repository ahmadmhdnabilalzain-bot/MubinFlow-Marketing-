// The set's one person is replaced only where the senior seat declares
// that the face is what is wrong; pieces passed with the old one are
// named, and nothing is remade by itself.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';
const { standInTalk } = await import('./lib/social-talk-standin.mjs');
const { seniorSeam } = await import('./lib/social-order-senior.mjs');
const { makingDoors } = await import('./lib/social-order-making.mjs');
const { loadApprovals } = await import('./lib/approvals.mjs');

const root = path.resolve(import.meta.dirname, '..');
const org = JSON.parse(fs.readFileSync(`${root}/org/org.json`, 'utf8'));
const person = (what) => ({ kind: 'post', day: '2026-12-23',
  platform: 'instagram', caption: { en: 'x' }, seat: 'copywriter',
  picture: `A baker ${what} in a bright shop, one person, natural light, `
    + 'waist up', design: { people: { dress: 'smart-modest' } } });

test('a replaced person is made anew; passed frames are named', async () => {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'face-'));
  const dir = path.join(jobs, 'pieces');
  fs.mkdirSync(dir);
  const said = { p1: { ...person('holding bread'), unmade: true },
    p2: person('at the oven'), p3: { ...person('by the till'),
      unmade: true } };
  for (const id of Object.keys(said)) {
    fs.writeFileSync(path.join(dir, `${id}.json`), '{}');
  }
  let faces = 0;
  const shown = {};
  const doors = makingDoors({ jobsRoot: jobs, jobOf: () => 'INT-face',
    dir: () => dir, written: (_c, _o, id) => said[id],
    briefOf: async () => ({ business: 'Demo Bakery' }),
    peopleDoor: { make: async () => ({ bytes: Buffer.from(
      `face-${faces += 1}`), costUsd: 0.1 }),
    edit: async (i) => ({ bytes: i.refs[0].bytes, costUsd: 0.1 }) },
    artOf: (_c, _o, id) => ({ bytes: fs.readFileSync(path.join(dir,
      `${id}-art.png`)), standIn: false }),
    picture: async (_c, _o, id, _w, who) => { shown[id] = String(who.bytes);
      fs.writeFileSync(path.join(dir, `${id}-art.png`), who.bytes);
      return { bytes: who.bytes, files: [`${id}.png`], standIn: false }; },
    asPiece: (id, _w, r) => ({ id, files: r.files }),
    madeFilm: async (_c, _o, _i, w) => ({ w }), samePicture: async () => {},
    keep: async (_c, _o, id, w) => { said[id] = w; } });
  await doors.late('c', 'o1', { id: 'p1' });
  said.p1 = person('holding bread');
  said.p2 = person('at the oven');
  fs.writeFileSync(path.join(dir, 'p2-art.png'), shown.p1);
  const passed = await doors.newFace('c', 'o1', 'p1', said.p1);
  assert.deepEqual(passed, ['p2']);
  assert.equal(shown.p1, 'face-2');
  await doors.late('c', 'o1', { id: 'p3' });
  assert.equal(shown.p3, 'face-2');
  assert.equal(faces, 2);
});

function seam(first, calls) {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'face-'));
  let asked = 0;
  const w = person('holding bread');
  return seniorSeam({ jobsRoot: jobs, jobOf: () => 'INT-x',
    motion: { refusal: async () => [] }, clientFiles: async () => [],
    agents: { seat: async () => (asked++ ? SEAT_YES : first),
      repair: async () => w },
    names: org.agents.map((a) => a.id), matrix: loadApprovals(`${root}/`),
    door: (_s, _r, _c, _o, fn) => fn(), dir: () => jobs,
    talkAsk: standInTalk, written: () => w,
    briefOf: async () => ({ languages: ['en'] }),
    langsOf: async () => ['en'], gated: async (_c, _o, x) => x,
    asWritten: async (_c, _o, _w, p) => p, seenBy: async (_c, _o, x) => x,
    designed: async (_c, _o, x) => x, keep: async () => {},
    newFace: async (_c, _o, id) => { calls.push(id); return ['p2']; },
    redesign: async (_c, _o, _i, _w, _was, p) => p }).senior;
}

test('only the declared face replaces the person', async () => {
  const no = { ok: false, reasons: ['the face is not the same'] };
  for (const [said, want] of [[no, []], [{ ...no, face: true }, ['p1']]]) {
    const calls = [];
    const got = await seam(said, calls)('c', 'o', { id: 'p1',
      caption: { en: 'x' }, files: [] });
    assert.deepEqual(calls, want);
    const named = JSON.stringify([got.reasons, got.piece?.left])
      .includes('passed with the old one: p2');
    assert.equal(named, want.length > 0, JSON.stringify(got));
  }
});
