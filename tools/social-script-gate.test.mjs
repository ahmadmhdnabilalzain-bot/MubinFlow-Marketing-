// The owner reads a video's script before anything is paid for: no paid
// picture, voice or film call is reachable for a video until its script
// is approved on the order, by any door of the order's seams.
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');
const { standInTalk } = await import('./lib/social-talk-standin.mjs');
const { standInBriefSeats } = await import(
  './lib/social-video-brief-standin.mjs');

const AT = '2026-12-21T08:00:00Z';
const reel = (more = {}) => ({ kind: 'reel', platform: 'instagram',
  day: '2026-12-24', picture: 'A counter in soft morning light',
  caption: { en: 'Coffee, ready by nine.' },
  motion: { family: 'type-in-motion', component: 'headline', props: {
    text: { text: 'Coffee by nine.', lang: 'en' }, size: 150, y: 0.4 } },
  ...more });

function rig({ revised, repaired, agents, count = 1 } = {}) {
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
    agents: { ...standInBriefSeats,
      write: async () => Array.from({ length: count }, () => reel()),
      seat: async () => SEAT_YES,
      repair: async (_b, p) => repaired ?? p,
      revise: async () => revised, ...agents },
    pictures: async () => { paid.push('picture');
      return { bytes: standInPng(), standIn: true }; },
    motion: { refusal: async () => [], render },
    describe: async () => ({ text: 'a film' }),
    talkAsk: standInTalk,
    briefOf: async () => ({ languages: ['en'], business: 'K', sector: 'cafe',
      goals: 'reach', tone: 'warm' }) });
  return { seams, paid, base };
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

const briefPath = (base, p) => path.join(base, 'pieces', 'c', 'o1',
  `${p.id}.video-brief.json`);

for (const count of [12, 24]) {
  test(`a month of ${count}: each video gets its own signed brief`,
    async () => {
      const { seams, base } = rig({ count });
      const plan = await seams.makePlan('c', 'o1', count, AT);
      assert.equal(plan.pieces.length, count, plan.message);
      for (const p of plan.pieces) {
        await seams.makeVideo('c', 'o1', p, p.script);
        const brief = JSON.parse(fs.readFileSync(briefPath(base, p), 'utf8'));
        assert.equal(brief.envelope.signOff.by, 'creative-director');
        assert.equal(brief.script, p.script.en);
      }
    });
}

for (const [name, agents, why] of [
  ['with no writer of the brief', { videoBrief: undefined }, /no seat writes/],
  ['while the seat returns the brief', { briefSeat: async () => ({ ok: false,
    reasons: ['It drops the script.'] }) }, /video-brief|the talk is kept/],
  ['while a question waits', { videoBrief: async () => ({
    questions: ['Who may approve the price claim?'] }) },
  /fault of our checklist.*Who may approve the price claim/]]) {
  test(`no film ${name}`, async () => {
    const { seams, paid, base, p } = await planned({ agents });
    await assert.rejects(seams.makeVideo('c', 'o1', p, p.script), why);
    assert.equal(fs.existsSync(briefPath(base, p)), false);
    assert.deepEqual(paid, []);
  });
}

test('take the signature away and nothing more is made', async () => {
  let looks = 0;
  const { seams, paid, base, p } = await planned({ agents: { revise:
    async () => reel({ picture: `Another counter, take ${looks++}` }) } });
  const made = await seams.makeVideo('c', 'o1', p, p.script);
  const file = briefPath(base, p);
  const signed = JSON.parse(fs.readFileSync(file, 'utf8'));
  paid.length = 0;
  for (const unsigned of [{ envelope: { status: 'draft' } },
    { envelope: { status: 'signed-off', signOff: { by: 'copywriter' } } },
    { script: 'another script' }]) {
    fs.writeFileSync(file, JSON.stringify({ ...signed, ...unsigned }));
    await assert.rejects(seams.revise('c', 'o1', { ...p, ...made },
      'another counter'), /video-brief is signed/, JSON.stringify(unsigned));
  }
  assert.deepEqual(paid, []);
});

test('the question of a brief leaves once the brief is signed', async () => {
  let asked = 0;
  const videoBrief = async (...a) => (asked++ === 0
    ? { questions: ['Who may approve the price claim?'] }
    : standInBriefSeats.videoBrief(...a));
  const { seams, base, p } = await planned({ agents: { videoBrief } });
  const rows = () => JSON.parse(fs.readFileSync(path.join(base, 'pieces',
    'c', 'o1', 'held.json'), 'utf8')).map((r) => r.matter);
  await assert.rejects(seams.makeVideo('c', 'o1', p, p.script), /price/);
  assert.deepEqual(rows(), [`video-brief:${p.id}`]);
  await seams.makeVideo('c', 'o1', p, p.script);
  assert.deepEqual(rows(), []);
});
