#!/usr/bin/env node
// R3 live proof (LEDGER 4kg, 4vy, 4us): one real social order through
// the coded flow (the job machine, tools/lib/social-order-wiring.mjs,
// the seams, the studio render) for one UAE stand-in business, asking
// for two posts and two reels. The model steps (writer, repair,
// creative director) run on the session: the Agent SDK on the logged-in
// Claude Code, no API key. The picture step is a stand-in plate (the
// code's own labelled stand-in), so nothing is spent on fal.
//   node --import tsx tools/social-video-live.mjs [out-dir] [brief.json]
// A brief file ({ order, count, brief }) replaces the default brief, so
// one run can ask for the techniques a client would name (soc-motion).
// Writes the order record, the films, the contact sheets, the verdicts
// and ffprobe of each film to the out dir (default lab/reach/social-video).
import { SEAT_YES } from './lib/seat-yes.mjs';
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
import { openSocialOrder, confirmSocialBrief, markSocialPaid,
  recordSocialAct, socialPieces } from
  '../packages/worker-service/src/social-order-store.ts';
import { socialOrderWiring } from './lib/social-order-wiring.mjs';
import { testPayment } from './lib/social-order-pay.mjs';
import { standInPng } from './lib/social-pictures.mjs';
import { catalogueSummary } from './lib/social-motion.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const out = path.resolve(process.argv[2] ?? `${repo}/lab/reach/social-video`);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'r3-live-'));
process.env.MARKETING_ZIPS_DIR = path.join(work, 'zips');
process.env.MF_JOBS_ROOT = path.join(work, 'jobs');
const C = 'dune-bakery', HOUR = 3_600_000;
const given = process.argv[3]
  ? JSON.parse(fs.readFileSync(path.resolve(process.argv[3]), 'utf8'))
  : null;
const O = given?.order ?? 'o-r3';
const brief = given?.brief ?? { business: 'Dune Bakery',
  sector: 'bakery, Al Quoz, Dubai',
  goals: 'Two Instagram posts and one Instagram reel (video) over the '
    + 'next week: more walk-in customers on weekday mornings',
  tone: 'warm, local, plain', days: [] };
if (Array.isArray(brief.goals)) brief.goals = brief.goals.join('');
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
  // SOC_NO_SEAT: the order's reach is the unit; no seat scores the look
  seat: async (b, p, who, film, pics) => { if (process.env.SOC_NO_SEAT) {
    log.verdicts.push({ kind: p.kind, day: p.day, seat: who,
      skipped: 'not asked: a judged run is not part of this unit' });
    return SEAT_YES; }
    const r = await real.seat(b, p,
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
  // the film-description model (Gemini) is not reachable from this
  // container: the seat is given the measured figures and says so
  describe: process.env.SOC_STANDIN_DESCRIBE ? async () => ({ text:
    'No written description: the film-description model is not '
    + 'reachable in this run. Judge the copy from the measured figures.',
  }) : undefined,
  pictures: async () => ({ bytes: standInPng(64), standIn: true,
    why: 'live proof: stand-in plate, no fal spend' }) });
const env = { records, settings: SERVICE_DEFAULTS, owner: 'r3-live',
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

say(`R3 live proof: a social order of ${given?.count ?? 3} pieces `
  + `(order ${O})`);
say(`business ${brief.business}; start ${new Date(now).toISOString()}`);
await openSocialOrder(records, { client: C, order: O,
  business: brief.business, count: given?.count ?? 3, regulated: false });
await tick();
now += HOUR;
await confirmSocialBrief(records, C, O, brief);
await tick();
now += HOUR;
await markSocialPaid(records, C, O, testPayment({ client: C, order: O,
  amount: 90000, id: 'r3', nowMs: now }));
say('payment: a signed Stripe test-mode event, verified; order paid');
await tick();
let rec = await state();
if (!rec.pieces?.length) {
  say(`no pieces: ${JSON.stringify(rec)}`);
  say(`repairs: ${JSON.stringify(log.repairs).slice(0, 2500)}`);
}
say(`first set: ${(rec.pieces ?? []).map((p) =>
  `${p.id}:${p.kind}:${p.status}`).join(' ')}`);
now += HOUR;
for (const p of await socialPieces(records, C, O)) {
  if (p.status === 'waiting') await recordSocialAct(records, C, O,
    { piece: p.id, kind: 'approve' }, new Date(now).toISOString());
}
for (let i = 0; i < 10 && !(rec = await state()).done; i++) {
  await tick();
  now += 6 * HOUR;
}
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
