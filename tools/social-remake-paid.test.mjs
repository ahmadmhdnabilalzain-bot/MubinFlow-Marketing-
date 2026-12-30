// A held film made again buys only what is missing, on the real making
// road with paid doors that log each send: no writer is asked, and no
// shot or voice already paid for is bought again.
import { standInBriefSeats }
  from './lib/social-video-brief-standin.mjs';
import { SEAT_YES } from './lib/seat-yes.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';

const { socialSeams } = await import('./lib/social-order-seams.mjs');
const { standInArabic } = await import('./lib/social-arabic.mjs');
const { standInPng } = await import('./lib/social-pictures.mjs');
const film = { ...SPOKEN, shots: [...SPOKEN.shots.map((s) => ({ ...s,
  seconds: 4 })), { scene: 'The door opens on the street', seconds: 4 }] };
const reel = () => ({ kind: 'reel', platform: 'instagram',
  day: '2026-12-24', picture: 'A counter',
  caption: { en: 'Coffee, ready by nine.' }, film });

/** A first making that fails where `breaks` says, then the release of
 * the two-failures hold; what the remake after it sends. */
async function remade(breaks) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rm-'));
  const log = [];
  let down = true;
  const doors = () => {
    const d = fakePorts(log);
    // the same film gives the same last frame, as a real reading does
    d.lastFrame = async (_f, out) => fs.writeFileSync(out, standInPng());
    for (const name of ['speech', 'shot']) {
      const real = d[name];
      d[name] = async (a) => {
        if (down && breaks(name, a)) throw new Error(`${name} refused`);
        return real(a);
      };
    }
    return d;
  };
  const asked = () => { log.push({ name: 'writer' }); return reel(); };
  const seams = socialSeams({ arabicGate: standInArabic, base,
    platform: 'instagram', jobsRoot: path.join(base, 'jobs'), job: 'gate',
    genPorts: async () => doors(),
    agents: { ...standInBriefSeats,
      write: async () => [reel()], seat: async () => SEAT_YES,
      repair: async () => asked(), revise: async () => asked() },
    pictures: async () => ({ bytes: standInPng(), standIn: false }),
    motion: { refusal: async () => [], render: async () => ({ ok: false }) },
    describe: async () => ({ text: 'a film' }),
    briefOf: async () => ({ languages: ['en'], business: 'K',
      sector: 'cafe', goals: 'reach', tone: 'warm' }) });
  const p = (await seams.makePlan('c', 'o1', 1,
    '2026-12-21T08:00:00Z')).pieces[0];
  const first = await seams.makeVideo('c', 'o1', p, p.script);
  const atFirst = log.filter((l) => l.name === 'shot')
    .map((l) => l.arg.shot);
  down = false;
  for (const held of fs.readdirSync(base, { recursive: true }).map(String)
    .filter((n) => n.endsWith('paid/asks'))) {
    fs.rmSync(path.join(base, held), { recursive: true });
  }
  log.length = 0;
  const got = await seams.remake('c', 'o1', { ...p, ...first });
  const sends = log.filter((l) => ['speech', 'shot', 'writer']
    .includes(l.name)).map((l) => `${l.name} ${l.arg?.shot ?? ''}`.trim());
  return { got, sends, atFirst };
}

test('one shot of three missing: that shot alone is bought', async () => {
  const { got, sends } = await remade((n, a) => n === 'shot'
    && a.shot === 's3');
  assert.deepEqual(sends, ['shot s3']);
  assert.equal(got.film.file, 'p1.mp4');
  assert.equal(got.files[0], 'p1.mp4');
});

test('the first making\'s mends buy a good shot once', async () => {
  const { atFirst } = await remade((n, a) => n === 'shot'
    && a.shot === 's3');
  assert.deepEqual(atFirst, ['s1', 's2']);
});

test('the voice failed before any shot: each bought once', async () => {
  const { got, sends } = await remade((n) => n === 'speech');
  assert.deepEqual(sends, ['speech', 'shot s1', 'shot s2', 'shot s3']);
  assert.equal(got.film.file, 'p1.mp4');
});

test('one slide of a carousel missing: drawn again, nothing bought',
  async () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rm-c-'));
    const frame = (en, ar) => ({ en: { headline: en },
      ar: { headline: ar } });
    const design = { family: 'monolith', ...frame('One team', 'فريق واحد'),
      copy: frame('One team', 'فريق واحد'), slides: [
        frame('You say', 'تقول'), frame('We make', 'نصنع'),
        frame('You check', 'تراجع'), frame('We post', 'ننشر')] };
    const paid = [];
    const written = { kind: 'carousel', platform: 'instagram',
      day: '2026-12-29', picture: 'A desk in morning light', design,
      caption: { en: 'One team.', ar: 'فريق واحد.' } };
    const seams = socialSeams({ arabicGate: standInArabic, base,
      platform: 'instagram', proof: true, standIns: false,
      jobsRoot: path.join(base, 'jobs'), job: 'INT-social-slides',
      agents: { ...standInBriefSeats,
      write: async () => [written], seat: async () => SEAT_YES,
        repair: async () => { paid.push('writer'); return written; },
        revise: async () => written },
      briefOf: async () => ({ languages: ['en', 'ar'], business: 'Studio',
        sector: 'services', goals: 'be known', tone: 'calm' }),
      pictures: async () => { paid.push('picture');
        return { bytes: standInPng(540), standIn: false }; } });
    const made = await seams.makeNext('c', 'o', 1, '2026-12-22T08:00:00Z',
      [], { count: 4, firstDay: '2026-12-28',
        mix: { static: 1, carousel: 1, motion: 1, cinematic: 1 } });
    const p = made.piece;
    const dir = path.join(base, 'pieces', 'c', 'o');
    const gone = p.files.at(-1);
    fs.rmSync(path.join(dir, gone));
    paid.length = 0;
    const got = await seams.remake('c', 'o',
      { ...p, files: p.files.slice(0, -1) });
    assert.deepEqual(paid, []);
    assert.deepEqual(got.files, p.files);
    assert.ok(fs.existsSync(path.join(dir, gone)));
  });
