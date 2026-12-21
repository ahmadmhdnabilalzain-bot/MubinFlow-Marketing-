// Cases of tools/review-film-seat.test.mjs, run under tsx: the senior
// seat sends a film back; the writer's new film fails its first make;
// the render's refusal goes back to the writer (as in the first make)
// and the piece does not carry the error. Fake doors; nothing is sent.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialSeams } from './social-order-seams.mjs';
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
const next = () => ({ ...SPOKEN, shots: [{ ...SPOKEN.shots[0], scene:
  `She greets the camera, take ${n += 1}` }, SPOKEN.shots[1]] });
const agents = { write: async () => [reel(SPOKEN)],
  repair: async () => { log.repairs.push(phase); phase = 'rework';
    return reel(next()); },
  seat: async () => (seats += 1) === 1 ? { ok: false,
    reasons: ['the film opens too slowly'] } : { ok: true },
  revise: async (_b, p) => p };
const ports = () => { const p = fakePorts(log.calls);
  return { ...p, shot: async (a) => { if (phase === 'rework' && !failed) {
    failed += 1; throw new Error('fal refused the shot'); }
  return p.shot(a); } }; };
const seams = socialSeams({ agents, base, platform: 'instagram',
  pictures: async () => ({ bytes: standInPng(), standIn: true }),
  jobsRoot: path.join(base, 'jobs'), job: 'INT-social-rvseat',
  briefOf: async () => ({ business: 'K', sector: 'bakery', goals: 'orders',
    tone: 'warm' }), catalogue: 'CAT',
  describe: async () => ({ text: 'WRITTEN DESCRIPTION' }),
  genPorts: async () => ports() });
const set = await seams.makeSet('c1', 'o-seat', 1, '2026-12-21T08:00:00Z');
const sen = await seams.senior('c1', 'o-seat', set.pieces[0]);
console.log(JSON.stringify({ ok: sen.ok, error: sen.piece?.film?.error,
  file: sen.piece?.film?.file, repairs: log.repairs, failed }));
