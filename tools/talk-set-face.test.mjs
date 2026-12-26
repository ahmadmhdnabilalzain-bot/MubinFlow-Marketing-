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
    assert.equal(got.ok, want.length === 0, JSON.stringify(got));
  }
});

test('the set waits under one row, and nothing more is bought', async () => {
  const calls = [];
  const senior = seam({ ok: false, reasons: ['x'], face: true }, calls);
  const ask = (id) => senior('c', 'o', { id, caption: { en: 'x' },
    files: [] });
  const [a, b] = [await ask('p1'), await ask('p3')];
  for (const got of [a, b]) {
    assert.deepEqual([got.ok, got.held], [false, true]);
    assert.match(got.reasons.join(), /passed with the old one: p2/);
    assert.equal(got.rows[0].matter, 'set-face/p2');
  }
  assert.equal(a.rows[0].at, b.rows[0].at, 'one alarm');
  assert.deepEqual(calls, ['p1']);
});

const { releasePiece } = await import('./lib/social-held.mjs');

test('"remake them" unmakes those posts; "two people" leaves them',
  async () => {
    for (const [said, remade] of [[{ remake: true }, true], [{}, false]]) {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'face-'));
      const at = (f) => path.join(dir, f);
      fs.writeFileSync(at('set-face.json'),
        JSON.stringify({ posts: ['p2'], at: '2026-12-21T08:00:00Z' }));
      fs.writeFileSync(at('p2.json'), JSON.stringify(person('at the oven')));
      fs.writeFileSync(at('p2-art.png'), 'old');
      await releasePiece(dir, 'INT-x', { matter: 'set-face/p2', words: '',
        by: 'lead', ...said });
      assert.equal(fs.existsSync(at('set-face.json')), false);
      assert.equal(fs.existsSync(at('p2-art.png')), !remade);
      assert.equal(!!JSON.parse(fs.readFileSync(at('p2.json'), 'utf8'))
        .unmade, remade);
    }
  });

const { stoppedNow } = await import('./lib/stop-look.mjs');

// every paid road of the senior seat, walked with a stop said
test('each paid call under the senior seat looks for the stop', async () => {
  const seen = {};
  const mark = (name, out) => async (...a) => {
    seen[name] = await stoppedNow(); return out(...a); };
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'face-'));
  const w = { ...person('holding bread'), unmade: true };
  let asked = 0;
  const senior = seniorSeam({ jobsRoot: jobs, jobOf: () => 'INT-x',
    motion: { refusal: async () => [] }, clientFiles: async () => [],
    agents: { seat: async () => (asked++ ? SEAT_YES
      : { ok: false, reasons: ['again'], face: true }),
    repair: async () => ({ ...w, caption: { en: 'y' } }) },
    names: org.agents.map((a) => a.id), matrix: loadApprovals(`${root}/`),
    door: (_s, _r, _c, _o, fn) => fn(), dir: () => jobs,
    talkAsk: standInTalk, written: () => w,
    briefOf: async () => ({ languages: ['en'] }),
    langsOf: async () => ['en'], gated: async (_c, _o, x) => x,
    seenBy: async (_c, _o, x) => x, keep: async () => {},
    asWritten: mark('asWritten', (_c, _o, _w, p) => p),
    late: mark('late', (_c, _o, p) => ({ ...p })),
    newFace: mark('newFace', () => []),
    designed: mark('designed', (_c, _o, x) => x),
    redesign: mark('redesign', (_c, _o, _i, _w, _was, p) => p) }).senior;
  await senior('c', 'o', { id: 'p1', caption: { en: 'x' }, files: [] },
    async () => true);
  assert.deepEqual(seen, { asWritten: true, late: true, newFace: true,
    designed: true, redesign: true });
});

test('a new face after a stop buys no person and no picture', async () => {
  const jobs = fs.mkdtempSync(path.join(os.tmpdir(), 'face-'));
  let paid = 0;
  const buy = async () => { paid += 1; return { bytes: Buffer.from('x') }; };
  const doors = makingDoors({ jobsRoot: jobs, jobOf: () => 'INT-face',
    dir: () => jobs, written: () => person('by the till'),
    briefOf: async () => ({ business: 'Demo Bakery' }),
    peopleDoor: { make: buy, edit: buy }, picture: buy });
  const { withStopLook } = await import('./lib/stop-look.mjs');
  await assert.rejects(withStopLook(async () => true, () =>
    doors.newFace('c', 'o1', 'p1', person('by the till'))), /stopped/);
  assert.equal(paid, 0);
});
