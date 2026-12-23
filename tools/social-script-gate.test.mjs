// The owner reads a video's script before anything is paid for: no paid
// picture, voice or film call is reachable for a video until its script
// is approved on the order, by any door of the order's seams.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');

const AT = '2026-12-21T08:00:00Z';
const reel = (more = {}) => ({ kind: 'reel', platform: 'instagram',
  day: '2026-12-24', picture: 'A counter in soft morning light',
  caption: { en: 'Coffee, ready by nine.' },
  motion: { family: 'type-in-motion', component: 'headline', props: {
    text: { text: 'Coffee by nine.', lang: 'en' }, size: 150, y: 0.4 } },
  ...more });

function rig({ revised, repaired } = {}) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  const paid = [];
  const render = async ({ id, dir }) => {
    paid.push('render');
    fs.mkdirSync(dir, { recursive: true });
    for (const f of [`${id}.mp4`, `${id}-sheet.png`]) {
      fs.writeFileSync(path.join(dir, f), standInPng());
    }
    return { ok: true, film: path.join(dir, `${id}.mp4`),
      sheet: path.join(dir, `${id}-sheet.png`), frames: [0],
      measures: { lengthMs: 5000, framesWritten: 150 } };
  };
  const seams = socialSeams({ arabicGate: standInArabic, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'), job: 'gate',
    agents: { write: async () => [reel()], seat: async () => ({ ok: true }),
      repair: async (_b, p) => repaired ?? p,
      revise: async () => revised },
    pictures: async () => { paid.push('picture');
      return { bytes: standInPng(), standIn: true }; },
    motion: { refusal: async () => [], render },
    describe: async () => ({ text: 'a film' }),
    briefOf: async () => ({ business: 'K', sector: 'cafe',
      goals: 'reach', tone: 'warm' }) });
  return { seams, paid };
}

const newLook = reel({ picture: 'A different counter at noon' });

for (const [door, run] of [
  ['the month plan', (s) => s.makePlan('c', 'o1', 1, AT)],
  ['the whole set', (s) => s.makeSet('c', 'o1', 1, AT)],
  ['one piece at a time', (s) => s.makeNext('c', 'o1', 0, AT, [],
    { count: 1 })]]) {
  test(`${door} pays for nothing and gives the script`, async () => {
    const { seams, paid } = rig();
    const got = await run(seams);
    assert.equal(got.ok, true, got.message);
    const piece = got.piece ?? got.pieces[0];
    assert.match(piece.script.en, /Coffee by nine/);
    assert.deepEqual(piece.files, []);
    assert.deepEqual(paid, []);
  });
}

const planned = async (more) => {
  const r = rig(more);
  const p = (await r.seams.makePlan('c', 'o1', 1, AT)).pieces[0];
  return { ...r, p };
};

test('a comment redo of an unapproved video pays for nothing', async () => {
  const { seams, paid, p } = await planned({ revised: newLook });
  await assert.rejects(seams.revise('c', 'o1', p, 'another counter'),
    /script is approved/);
  assert.deepEqual(paid, []);
});

test('a repair of an unapproved video pays for nothing', async () => {
  const look = reel();
  look.motion.props.y = 0.5;
  const { seams, paid, p } = await planned({ repaired: look });
  await assert.rejects(seams.repair('c', 'o1', p, ['move it']),
    /script is approved/);
  assert.deepEqual(paid, []);
});

test('once approved the video is made, and its redo may be too',
  async () => {
    const { seams, paid, p } = await planned({ revised: newLook });
    await assert.rejects(seams.makeVideo('c', 'o1', p, { en: 'other' }),
      /not the approved plan/);
    const made = await seams.makeVideo('c', 'o1', p, p.script);
    assert.ok(made.files.length > 0);
    assert.deepEqual(paid, ['picture', 'render']);
    await seams.revise('c', 'o1', { ...p, ...made }, 'another counter');
    assert.deepEqual(paid.slice(2), ['picture', 'render']);
  });

test('an approval holds for its own words only', async () => {
  const other = reel();
  other.motion.props.text.text = 'Tea by ten.';
  const { seams, paid, p } = await planned({ revised: other });
  await seams.makeVideo('c', 'o1', p, p.script);
  paid.length = 0;
  const got = await seams.revise('c', 'o1', p, 'say tea');
  assert.match(got.rescript.en, /Tea by ten/);
  assert.deepEqual(paid, []);
});

test('the board tool buys no frame before a person approved the script',
  async () => {
    const { assertApprovedOnOrder } = await import(
      './lib/social-script-approval.mjs');
    const home = fs.mkdtempSync(path.join(os.tmpdir(), 'board-'));
    const dir = path.join(home, 'records', 'social-order');
    fs.mkdirSync(dir, { recursive: true });
    const file = (scripting) => fs.writeFileSync(path.join(dir, 'o.json'),
      JSON.stringify({ value: { pieces: [{ id: 'p3', scripting }] } }));
    assert.throws(() => assertApprovedOnOrder(home, 'p3'), /approved/);
    for (const s of [{ status: 'open' },
      { status: 'approved', by: 'silence' }]) {
      file(s);
      assert.throws(() => assertApprovedOnOrder(home, 'p3'), /approved/);
    }
    file({ status: 'approved', by: 'client' });
    assertApprovedOnOrder(home, 'p3');
    const tool = fs.readFileSync(new URL('./social-film-board.mjs',
      import.meta.url), 'utf8');
    assert.match(tool, /board\(only\) \{\n  assertApprovedOnOrder\(/);
  });
