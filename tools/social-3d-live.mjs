#!/usr/bin/env node
// Made-layer live proof (LEDGER 4kg, 4vy, 4vz): one real social order through
// the coded flow (the job machine, tools/lib/social-order-wiring.mjs,
// the seams, the studio render) for one UAE stand-in business, asking
// for two posts and two reels. The model steps (writer, repair,
// creative director) run on the session: the Agent SDK on the logged-in
// Claude Code, no API key. The picture step is a stand-in plate (the
// code's own labelled stand-in), so nothing is spent on fal.
//   node --import tsx tools/social-3d-live.mjs [out-dir]
// Writes the order record, the films, the contact sheets, the verdicts
// and ffprobe of each film to the out dir (default lab/reach/social-3d).
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { socialOrderJobs }
  from '../packages/worker-service/src/social-order.ts';
import { JOBS } from '../packages/worker-service/src/jobs-table.ts';
import { memoryRecords } from '../packages/worker-service/src/records.ts';
import { SERVICE_DEFAULTS }
  from '../packages/worker-service/src/settings.ts';
import { openSocialOrder, confirmSocialBrief, markSocialPaid }
  from
  '../packages/worker-service/src/social-order-store.ts';
import { socialOrderWiring } from './lib/social-order-wiring.mjs';
import { testPayment } from './lib/social-order-pay.mjs';
import { catalogueSummary } from './lib/social-motion.mjs';

const repo = path.resolve(import.meta.dirname, '..');
/** A textured stand-in plate (a fractal made by ffmpeg), 1080x1920:
 * the tracker needs something to follow; it is labelled stand-in. */
const texturedPlate = () => {
  const f = path.join(os.tmpdir(), 'soc3d-plate.png');
  if (!fs.existsSync(f)) execFileSync('ffmpeg', ['-y', '-loglevel',
    'error', '-f', 'lavfi', '-i', 'mandelbrot=size=1080x1920:rate=1',
    '-frames:v', '1', f]);
  return fs.readFileSync(f);
};
const out = path.resolve(process.argv[2] ?? `${repo}/lab/reach/social-3d`);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'soc3d-live-'));
process.env.MARKETING_ZIPS_DIR = path.join(work, 'zips');
process.env.MF_JOBS_ROOT = path.join(work, 'jobs');
const C = 'souk-oud', O = 'o-3d', HOUR = 3_600_000;
const brief = { business: 'Souk Oud Perfumery',
  sector: 'perfume house, Al Seef, Dubai',
  goals: 'Five Instagram reels (video), one a day over the next week, '
    + 'each a different look: (1) liquid ink drifting over the picture; '
    + '(2) our perfume bottle as a lit 3D model turning; (3) the name '
    + '"Souk Oud" as extruded 3D lettering with the camera flying a '
    + 'curved path through it; (4) a small label pinned to one spot of '
    + 'the picture while the camera slowly moves over it, saying '
    + '"Al Seef"; (5) a friendly flat cartoon mascot waving. Aim: more '
    + 'visits to the shop in the evenings',
  tone: 'warm, local, plain', days: [] };
let now = Date.parse('2026-12-21T08:00:00Z');
const log = { writes: [], repairs: [], verdicts: [], notes: [] };
const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };

const { sdkSession, doorSession, runnerSocialAgents } = await import(
  '../packages/runner/src/index.ts');
const model = 'claude-sonnet-5-6';
const real = runnerSocialAgents({ root: repo, model,
  session: doorSession(sdkSession(), { model, estimateUsd: 0.12 }),
  limits: { maxTurns: 12, maxSeconds: 300, maxCostMicros: 600_000 } });
const agents = { ...real,
  write: async (...a) => { let r;
    try { r = await real.write(...a); } catch (e) {
      say(`writer failed: ${String(e.message).slice(0, 600)}`); throw e; }
    log.writes.push(r); return r; },
  repair: async (b, p, why, cat) => { log.repairs.push({ why });
    return real.repair(b, p, why, cat); },
  seat: async (b, p, who, film, pics) => { const r = await real.seat(b, p,
    who, film, pics); log.verdicts.push({ kind: p.kind, day: p.day,
    seat: who, film, pictures: (pics ?? []).map((x) => x.path),
    answer: r });
    // filed as they come: a long run can be stopped and still be read
    fs.mkdirSync(out, { recursive: true });
    fs.appendFileSync(path.join(out, 'verdicts.jsonl'), `${JSON.stringify(
      log.verdicts.at(-1))}\n`);
    return r; } };

const records = memoryRecords();
const wiring = await socialOrderWiring({ records, model, agents,
  base: path.join(work, 'base'), jobsRoot: process.env.MF_JOBS_ROOT,
  catalogue: await catalogueSummary(),
  briefOf: async () => brief,
  pictures: async () => ({ bytes: texturedPlate(), standIn: true,
    why: 'live proof: stand-in plate, no fal spend' }) });
const env = { records, settings: SERVICE_DEFAULTS, owner: 'soc3d-live',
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

say('Made-layer live proof: a social order with five reels');
say(`business ${brief.business}; start ${new Date(now).toISOString()}`);
await openSocialOrder(records, { client: C, order: O,
  business: brief.business, count: 5, regulated: false });
await tick();
now += HOUR;
await confirmSocialBrief(records, C, O, brief);
await tick();
now += HOUR;
await markSocialPaid(records, C, O, testPayment({ client: C, order: O,
  amount: 90000, id: '3d', nowMs: now }));
say('payment: a signed Stripe test-mode event, verified; order paid');
say(`make step: ${JSON.stringify(await tick()).slice(0, 900)}`);
let rec = await state();
say(`record after pay: ${JSON.stringify(rec).slice(0, 700)}`);
say(`first set: ${rec.pieces.map((p) => `${p.id}:${p.kind}:${p.status}`)
  .join(' ')}`);
// the seat's checks need a film description (a Gemini key, none is set
// up for this unit) and judging is not part of it: the run stops once
// the first set is made
say(`slot state: ${JSON.stringify(await records.get('job-state',
  `${C}/social-order:${O}`)).slice(0, 400)}`);
rec = await state();
say(`final: ${rec.pieces.map((p) => `${p.id}:${p.kind}:${p.status}`)
  .join(' ')} done=${rec.done}`);

// ---- file the run
fs.mkdirSync(out, { recursive: true });
const pieces = path.join(work, 'base', 'pieces', C, O);
for (const f of fs.readdirSync(pieces)) {
  fs.copyFileSync(path.join(pieces, f), path.join(out, f));
}
fs.writeFileSync(path.join(out, 'order-record.json'),
  JSON.stringify(rec, null, 1));
fs.writeFileSync(path.join(out, 'verdicts.json'),
  JSON.stringify(log, null, 1));
const jobs = path.join(work, 'jobs', 'internal');
const usage = fs.readdirSync(jobs).flatMap((j) => {
  const f = path.join(jobs, j, 'usage.jsonl');
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim()
    .split('\n').map((l) => JSON.parse(l)) : [];
});
const spent = usage.filter((u) => u.outcome === 'ok')
  .reduce((n, u) => n + Number(u.costUsd || 0), 0);
fs.writeFileSync(path.join(out, 'usage.jsonl'),
  usage.map((u) => JSON.stringify(u)).join('\n'));
say('');
say('--- the pieces');
for (const p of rec.pieces) {
  say(`${p.id} ${p.kind} ${p.day} standIn=${p.standIn} files=${
    p.files.join(',')}`);
  say(`  EN: ${p.caption.en}`);
  say(`  AR: ${p.caption.ar}`);
  if (p.film) say(`  film: ${JSON.stringify(p.film)}`);
}
say('--- ffprobe of each film');
for (const p of rec.pieces.filter((x) => x.film?.file)) {
  const j = JSON.parse(execFileSync('ffprobe', ['-v', 'error',
    '-count_frames', '-show_entries',
    'stream=width,height,nb_read_frames,r_frame_rate,codec_name:format='
    + 'duration', '-of', 'json', path.join(out, p.film.file)],
  { encoding: 'utf8' }));
  const s = j.streams[0];
  say(`${p.film.file}: ${s.codec_name} ${s.width}x${s.height} `
    + `${s.nb_read_frames} frames @ ${s.r_frame_rate}, `
    + `${Number(j.format.duration).toFixed(2)} s`);
}
say('--- the creative director\'s verdicts (the film it was given)');
for (const v of log.verdicts) {
  say(`${v.kind} ${v.day} by ${v.seat}: ${JSON.stringify(v.answer)}; `
    + `film: ${v.film?.file ?? JSON.stringify(v.film)}; sheet: `
    + `${v.film?.contactSheet ?? '-'}`);
}
say(`repairs sent back to the writer: ${log.repairs.length}`
  + (log.repairs.length ? ` (${log.repairs.map((r) =>
    r.why.join(' / ').slice(0, 160)).join(' || ')})` : ''));
say(`model steps on the session; usage lines ${usage.length}; metered `
  + `cost reported USD ${spent.toFixed(4)} (session, no API key)`);
say('pictures: stand-in plates (no fal spend)');
const zips = fs.existsSync(process.env.MARKETING_ZIPS_DIR)
  ? fs.readdirSync(path.join(process.env.MARKETING_ZIPS_DIR, C)) : [];
say(`delivery zip kept: ${zips.join(', ') || 'none'}`);
fs.writeFileSync(path.join(out, 'run.txt'), `${lines.join('\n')}\n`);
