#!/usr/bin/env node
// soc-film live proof (LEDGER 4kg, 4vy, 4us): one real social order
// through the coded flow (the job machine, the wiring, the seams, the
// generated film) for one UAE stand-in business. The model steps run on
// the session (no API key). The plate, the speaker, the voice and the
// shots are made on fal through the proxy; the plan call of every
// render is the order's own writer call (4tz). `--writer scripted`
// replaces only the writer (a given film ask, with `--dub ar` a spoken
// reel dubbed to Arabic); the seat stays the real one.
//   node --import tsx tools/social-film-live.mjs [--writer real|scripted]
//     [--dub ar] [--out dir] [--free]
// `--free` (5at): no paid picture or film. The plate is a stand-in, every
// paid door throws, and the run ends where the prepared-film gate stops it.
// `--free --requests`: stand-ins carry it to the first real shot, whose
// request is printed with its files.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { socialOrderJobs }
  from '../packages/worker-service/src/social-order.ts';
import { JOBS } from '../packages/worker-service/src/jobs-table.ts';
import { memoryRecords } from '../packages/worker-service/src/records.ts';
import { SERVICE_DEFAULTS }
  from '../packages/worker-service/src/settings.ts';
import { openSocialOrder, confirmSocialBrief, markSocialPaid,
  recordSocialAct, socialPieces } from
  '../packages/worker-service/src/social-order-store.ts';
import { socialOrderWiring } from './lib/social-order-wiring.mjs';
import { testPayment } from './lib/social-order-pay.mjs';
import { guidesFor } from './lib/social-guides.mjs';
import { catalogueSummary } from './lib/social-motion.mjs';
import { genFilmPorts } from './lib/social-genfilm-ports.mjs';
import { standIns } from './lib/genfilm-standins.mjs';
import { standInPng } from './lib/social-pictures.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`);
  return i < 0 ? d : process.argv[i + 1]; };
const repo = path.resolve(import.meta.dirname, '..');
const out = path.resolve(arg('out', `${repo}/lab/reach/soc-film`));
const writer = arg('writer', 'real'), dub = arg('dub');
const free = process.argv.includes('--free');
const requests = process.argv.includes('--requests'), asked = [];
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'socfilm-'));
process.env.MARKETING_ZIPS_DIR = path.join(work, 'zips');
process.env.MF_JOBS_ROOT = path.join(work, 'jobs');
// the measures' Python (requirements.txt and requirements-sync.txt) and
// the MediaPipe face model: set both, there is no default on a host
const python = process.env.VIDEO_TOOLS_PYTHON;
const faceModel = process.env.VIDEO_TOOLS_FACE_MODEL;
if (!free && (!python || !faceModel)) {
  console.error('set VIDEO_TOOLS_PYTHON (a Python with the video-tools '
    + 'requirements) and VIDEO_TOOLS_FACE_MODEL (face_landmarker.task); '
    + 'without them the mouth and face measures cannot run');
  process.exit(2);
}
const C = 'dune-bakery', O = `o-film-${writer}${dub ? `-${dub}` : ''}`;
const HOUR = 3_600_000;
const brief = { business: 'Dune Bakery', sector: 'bakery, Al Quoz, Dubai',
  goals: 'One Instagram reel (video) over the next week: the baker '
    + 'speaks to the camera about the morning bake, then the loaves '
    + 'come out. More walk-in customers on weekday mornings',
  tone: 'warm, local, plain', days: [] };
const SCRIPT = { kind: 'reel', platform: 'instagram', day: '2026-12-23',
  picture: 'A bakery counter in Al Quoz with a tray of loaves, early '
    + 'morning light',
  caption: { en: 'Fresh from the oven at seven. Dune Bakery, Al Quoz.',
    ar: 'خبز طازج من الفرن في السابعة. مخبز ديون في القوز.' },
  film: { speaker: { look: 'A woman in her thirties in a plain dark '
    + 'long-sleeved top and headscarf, behind a bakery counter', voice: {
    id: 'EXAVITQu4vr4xnSDxMaL', language: 'en' } }, shots: [
  { scene: 'She stands behind the counter in warm morning light and '
    + 'greets the camera', seconds: 4,
  line: 'Fresh from the oven at seven. Come by.' },
  { scene: 'A tray of golden loaves slides onto the wooden counter',
    seconds: 3 }], ...(dub ? { dub } : {}) } };

let now = Date.parse('2026-12-21T08:00:00Z');
const log = { writes: [], repairs: [], verdicts: [] };
const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };

const { sdkSession, doorSession, runnerSocialAgents } = await import(
  '../packages/runner/src/index.ts');
const model = 'sonnet';
const real = runnerSocialAgents({ root: repo, model,
  session: doorSession(sdkSession(), { model, estimateUsd: 0.12 }),
  limits: { maxTurns: 12, maxSeconds: 300, maxCostMicros: 600_000 } });
// The loop writer's review is held (4ts), so the free run keeps the
// runner's writer and hands it, as notes, the guides the loop writer
// would send for the forms asked.
const writing = !free ? real.write : (brief, days, platform, cat,
  notes = [], forms) => real.write(brief, days, platform, cat,
  [...notes, guidesFor(forms, brief)], forms);
const agents = { ...real,
  // the scripted writer still makes the real writer's call (it is the
  // plan call every render names, 4tz) and then gives its own piece
  write: async (...a) => { const got = await writing(...a);
    const r = writer === 'scripted' ? [SCRIPT] : got;
    log.writes.push(r); return r; },
  repair: async (b, p, why, cat) => { log.repairs.push({ why });
    return real.repair(b, p, why, cat); },
  seat: async (b, p, who, film, pics) => { const r = await real.seat(b, p,
    who, film, pics); log.verdicts.push({ kind: p.kind, day: p.day,
    seat: who, film, answer: r }); return r; } };

const jobOf = (o) => `INT-social-${String(o).toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')}`;
// the free run: a paid door reached is a failure, recorded and thrown
const reached = [];
const shut = (ports) => ({ ...ports, ...Object.fromEntries(['picture',
  'portrait', 'speech', 'shot', 'restyle', 'music', 'dubRelip'].map((n) => [n,
  async () => { reached.push(n); throw new Error(`paid door ${n}`); }])),
  parts: { ...ports.parts, picture: async (a) => {
    reached.push(`parts.picture ${a.kind}`);
    throw new Error('paid door: parts picture');
  } } });
const portsFor = (job, dir) => genFilmPorts({ job,
  jobsRoot: process.env.MF_JOBS_ROOT, dir, via: 'direct', python,
  faceModel, capUsd: 12, brief: { business: brief.business, order: O } });
const records = memoryRecords();
const wiring = await socialOrderWiring({ records, model, agents,
  base: path.join(work, 'base'), jobsRoot: process.env.MF_JOBS_ROOT,
  catalogue: await catalogueSummary(), briefOf: async () => brief,
  capUsd: 12,
  genPorts: async (_c, o, dir) => {
    const ports = await portsFor(jobOf(o), dir);
    if (free && requests) return standIns(ports, { work, asked, reached });
    return free ? shut(ports) : ports;
  },
  pictures: free ? async () => ({ bytes: standInPng(), standIn: true,
    costUsd: 0 })
    : async (p) => (await portsFor(p.job, p.dir)).picture(p) });
const env = { records, settings: SERVICE_DEFAULTS, owner: 'socfilm-live',
  ports: { socialOrders: wiring.ports },
  host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }),
      acquireRunLease: async () => ({ ok: true }),
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } };
const row = JOBS.find((j) => j.id === 'social-order');
const tick = () => socialOrderJobs(env, row, C,
  new Date(now).toISOString(), 'Asia/Dubai');
const state = () => records.get('social-order', `${C}/${O}`);

say(`soc-film live proof: one reel, writer ${writer}${dub ? `, dub ${dub}`
  : ''}`);
say(`business ${brief.business}; start ${new Date(now).toISOString()}`);
// the free run is a package order holding one film and a chosen first
// day, so the first write is asked for a film and gets the film guide
// `--photo <file>`: the client's product photograph, attached to the order
const photo = process.argv[process.argv.indexOf('--photo') + 1];
if (process.argv.includes('--photo')) {
  const got = await wiring.ports.attachFile(C, O, { of: 'product',
    name: path.basename(photo), bytes: fs.readFileSync(photo) });
  if (!got.ok) throw new Error(got.reasons.join('; '));
  say(`photograph on file: ${got.file.id} (${got.file.of})`);
}
await openSocialOrder(records, { client: C, order: O,
  business: brief.business, count: 1, regulated: false,
  ...(free ? { perPeriod: { static: 0, carousel: 0, motion: 0,
    cinematic: 1 } } : {}) });
if (free) await records.put('social-first-day', `${C}/${O}`,
  { day: '2026-12-28' });
await tick();
now += HOUR;
await confirmSocialBrief(records, C, O, brief);
await tick();
now += HOUR;
await markSocialPaid(records, C, O, testPayment({ client: C, order: O,
  amount: 30000, id: 'sf', nowMs: now }));
say('payment: a signed Stripe test-mode event, verified; order paid');
await tick();
let rec = await state();
say(`first set: ${rec.pieces.map((p) => `${p.id}:${p.kind}:${p.status}`)
  .join(' ')}`);
now += HOUR;
for (const p of await socialPieces(records, C, O)) {
  if (p.status === 'waiting') await recordSocialAct(records, C, O,
    { piece: p.id, kind: 'approve' }, new Date(now).toISOString());
  // the client approves the script: a film is made only after it (4xa)
}
for (let i = 0; i < 10 && !(rec = await state()).done; i++) {
  await tick();
  now += 6 * HOUR;
  // the client approves the script: a film is made only after it (4xa)
  if (free) for (const p of (await state()).pieces) {
    if (p.scripting?.status === 'open') await recordSocialAct(records, C, O,
      { piece: p.id, kind: 'script-approve' }, new Date(now).toISOString());
  }
}
rec = await state();
say(`final: ${rec.pieces.map((p) => `${p.id}:${p.kind}:${p.status}`)
  .join(' ')} done=${rec.done}`);

fs.mkdirSync(out, { recursive: true });
const tag = `${writer}${dub ? `-${dub}` : ''}`;
const dest = path.join(out, tag);
fs.mkdirSync(dest, { recursive: true });
const pieces = path.join(work, 'base', 'pieces', C, O);
// an order held before any piece was written has no folder
for (const f of fs.existsSync(pieces) ? fs.readdirSync(pieces) : []) {
  fs.cpSync(path.join(pieces, f), path.join(dest, f), { recursive: true });
}
fs.writeFileSync(path.join(dest, 'order-record.json'),
  JSON.stringify(rec, null, 1));
fs.writeFileSync(path.join(dest, 'verdicts.json'),
  JSON.stringify(log, null, 1));
const jobs = path.join(work, 'jobs', 'internal');
const usage = fs.readdirSync(jobs).flatMap((j) => {
  const f = path.join(jobs, j, 'usage.jsonl');
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim()
    .split('\n').map((l) => JSON.parse(l)) : [];
});
fs.writeFileSync(path.join(dest, 'usage.jsonl'),
  usage.map((u) => JSON.stringify(u)).join('\n'));
const fal = usage.filter((u) => u.provider === 'fal' && u.outcome === 'ok');
const usd = (xs) => xs.reduce((n, u) => n + Number(u.costUsd || 0), 0);
say('');
say('--- the pieces');
for (const p of rec.pieces) {
  say(`${p.id} ${p.kind} ${p.day} standIn=${p.standIn} files=${
    p.files.join(',')}`);
  say(`  EN: ${p.caption.en}`);
  if (p.film) say(`  film: ${JSON.stringify(p.film)}`);
}
say('--- the senior seat\'s answers (the film it was given)');
for (const v of log.verdicts) say(`${v.kind} ${v.day} by ${v.seat}: ${
  JSON.stringify(v.answer)}; film: ${JSON.stringify(v.film)}`);
say(`repairs sent to the writer: ${log.repairs.length} ${JSON.stringify(
  log.repairs.map((r) => r.why))}`);
if (free) say(`paid doors reached: ${reached.join(', ') || 'none'}`);
for (const a of asked) say(`--- asked\n${a}`);
say(`fal calls: ${fal.length}; fal spend USD ${usd(fal).toFixed(4)}; `
  + `all usage lines ${usage.length}, USD ${usd(usage).toFixed(4)}`);
for (const u of fal) say(`  ${u.step} ${u.model ?? ''} ${u.costUsd}`);
fs.writeFileSync(path.join(dest, 'run.txt'), `${lines.join('\n')}\n`);
