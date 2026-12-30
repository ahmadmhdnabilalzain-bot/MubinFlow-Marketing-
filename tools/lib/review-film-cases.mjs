// Cases of tools/review-film-seat.test.mjs, run under tsx: the senior
// seat sends a film back; the writer's new film fails its first make;
// the render's refusal goes back to the writer (as in the first make)
// and the piece does not carry the error. Fake doors; nothing is sent.
import { standInBriefSeats }
  from './social-video-brief-standin.mjs';
import { SEAT_YES } from './seat-yes.mjs';
import { standInTalk } from './social-talk-standin.mjs';
import { standInArabic } from './social-arabic.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-approved-seams.mjs';
import { standInPng } from './social-pictures.mjs';
import { fakePorts, SPOKEN } from './genfilm-fakes.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rvseat-'));
process.env.MARKETING_ZIPS_DIR = path.join(base, 'zips');
const reel = (film) => ({ kind: 'reel', platform: 'instagram',
  day: '2026-12-25', picture: 'Loaves on marble in morning light',
  caption: { en: 'Bread, ready by 3 pm.', ar: 'نخبز لكم كل صباح.' },
  film });
const log = { calls: [], repairs: [] };
let phase = 'first'; let failed = 0; let seats = 0; let n = 0;
// a new take keeps the approved words and scenes (4xa): only the look moves
const next = () => ({ ...SPOKEN, speaker: { ...SPOKEN.speaker,
  look: `${SPOKEN.speaker.look}, take ${n += 1}` } });
const agents = { ...standInBriefSeats, write: async () => [reel(SPOKEN)],
  repair: async () => { log.repairs.push(phase); phase = 'rework';
    return reel(next()); },
  seat: async () => (seats += 1) === 1 ? { ok: false,
    reasons: ['the film opens too slowly'] } : SEAT_YES,
  revise: async () => reel(next()) };
const ports = () => { const p = fakePorts(log.calls);
  return { ...p, shot: async (a) => { if (phase === 'rework' && !failed) {
    failed += 1; throw new Error('fal refused the shot'); }
  return p.shot(a); } }; };
const seams = socialSeams({ arabicGate: standInArabic, talkAsk: standInTalk,
  agents, base, platform: 'instagram',
  pictures: async () => ({ bytes: standInPng(), standIn: true }),
  jobsRoot: path.join(base, 'jobs'), job: 'INT-social-rvseat',
  briefOf: async () => ({ languages: ['en'], business: 'K',
  offer: 'from 7 am to 3 pm', sector: 'bakery', goals: 'orders',
    tone: 'warm' }), catalogue: 'CAT',
  describe: async () => ({ text: 'WRITTEN DESCRIPTION' }),
  genPorts: async () => ports() });
const set = await seams.makeSet('c1', 'o-seat', 1, '2026-12-21T08:00:00Z');
const view = (f) => ({ error: f?.error, file: f?.file,
  repairs: log.repairs.length, failed });
const arm = () => { phase = 'rework'; failed = 0; log.repairs = []; };
const out = {};
const sen = await seams.senior('c1', 'o-seat', set.pieces[0]);
out.senior = { ok: sen.ok, ...view(sen.piece?.film), repairs:
  log.repairs };
arm();
const rep = await seams.repair('c1', 'o-seat', sen.piece, ['slow open']);
out.repair = view(rep.film);
arm();
const rev = await seams.revise('c1', 'o-seat', rep, 'make it warmer');
out.revise = view(rev.film);
console.log(JSON.stringify(out));
