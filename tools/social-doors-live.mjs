#!/usr/bin/env node
// Client file door, live proof (LEDGER 4kg, 4vy; rows t20, t31, t33,
// t16, t17): one social order through the coded flow (records, the job
// machine, tools/lib/social-order-wiring.mjs, the seams, the studio's
// own renders) in which the client attaches four files on the order
// form (a Lottie, a Rive file, a 3D model, a clip of their film) and
// the writer's five reels use them. Real: the file door, the order
// records and job, the refusals, the Lottie, Rive and 3D renders in
// the studio, ffprobe, and the media-gen plans and prices of the two
// clip calls. Recorded stand-ins (paid or model calls): the writer and
// the seat, the picture, and the two fal clip calls (the clip sent
// comes back). Nothing is spent.
//   node --import tsx tools/social-doors-live.mjs [file]
// Writes the run to docs/verification/gs-social-doors.txt.
import { SEAT_YES } from './lib/seat-yes.mjs';
import 'tsx';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { socialOrderJobs }
  from '../packages/worker-service/src/social-order.ts';
import { JOBS } from '../packages/worker-service/src/jobs-table.ts';
import { memoryRecords } from '../packages/worker-service/src/records.ts';
import { SERVICE_DEFAULTS }
  from '../packages/worker-service/src/settings.ts';
import { openSocialOrder, confirmSocialBrief, markSocialPaid }
  from '../packages/worker-service/src/social-order-store.ts';
import { socialOrderWiring } from './lib/social-order-wiring.mjs';
import { testPayment } from './lib/social-order-pay.mjs';
import { catalogueSummary } from './lib/social-motion.mjs';
import { genFilmPorts } from './lib/social-genfilm-ports.mjs';
import { planRestyleOp } from './lib/social-genfilm-restyle.mjs';
import { standInPng } from './lib/social-pictures.mjs';
import { birbRive, cubeGlb, testClip, tickLottie }
  from './lib/social-motion-files-fixtures.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const dest = path.resolve(process.argv[2]
  ?? `${repo}/docs/verification/gs-social-doors.txt`);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'doors-live-'));
process.env.MARKETING_ZIPS_DIR = path.join(work, 'zips');
process.env.MF_JOBS_ROOT = path.join(work, 'jobs');
const C = 'souk-oud', O = 'o-doors', HOUR = 3_600_000;
const brief = { business: 'Souk Oud Perfumery',
  sector: 'perfume house, Al Seef, Dubai',
  goals: 'Five reels that use the files we attached: our Lottie mark, '
    + 'our Rive character, our 3D bottle, and our own clip twice',
  tone: 'warm, local, plain', days: [] };
let now = Date.parse('2026-12-21T08:00:00Z');
const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
const m = await import('../packages/media-gen/src/index.ts');
const { motionNoteCheck } = await import(
  '../packages/host-prod/src/note-source.ts');
const check = await motionNoteCheck()('agency');

const geo = { family: 'geo', component: 'geo-route', props: { from:
  'dubai', to: 'abu-dhabi', lang: 'en', duration: 60 } };
const asks = [
  { motion: { ...geo, lottie: { file: 'souk-mark' } } },
  { motion: { ...geo, rive: { file: 'souk-bird', inputs: { dance: true } } } },
  { motion: { family: 'made', component: 'scene-3d', props: { subject:
    'file', file: 'souk-bottle', flight: 'orbit' } } },
  { film: { from: 'souk-promo', mode: 'restyle',
    scene: 'warm gold evening light, soft film grain' } },
  { film: { from: 'souk-promo', mode: 'motion',
    scene: 'A glass perfume bottle on a dark table, lit from the side' } },
];
const writerLog = [];
const agents = {
  write: async (_b, days, platform, catalogue) => {
    writerLog.push(catalogue);
    return asks.map((a, i) => ({ kind: 'reel', platform, day: days[i],
      hashtags: ['#perfume', '#Dubai', '#SoukOudPerfumery'],
      picture: 'A glass perfume bottle on a dark table',
      caption: { en: `Evening scent ${i + 1}.`,
        ar: `عطر المساء ${i + 1}.` }, ...a }));
  },
  repair: async () => { throw new Error('no repair was expected'); },
  seat: async () => SEAT_YES,
  revise: async (_b, w) => w };

const records = memoryRecords();
const plans = [];
const genPorts = async (c, o, dir) => {
  const real = await genFilmPorts({ job: `INT-social-${O}`,
    jobsRoot: process.env.MF_JOBS_ROOT, dir, via: 'loop', capUsd: 6,
    brief: { business: brief.business, order: o } });
  return { ...real, restyle: async (a) => {
    const op = planRestyleOp(m, check, a);
    plans.push({ mode: a.mode, ok: op.ok !== false, endpoint: op.endpoint,
      costUsd: op.cost / 1e6, uploads: op.uploads?.map((u) => `${u.field}`
        + ` (${u.kind}, ${u.bytes} bytes)`), message: op.message });
    return { bytes: a.source, costUsd: 0 }; } };
};
const wiring = await socialOrderWiring({ records, model: 'recorded',
  agents, base: path.join(work, 'base'), jobsRoot: process.env.MF_JOBS_ROOT,
  catalogue: await catalogueSummary(), briefOf: async () => brief,
  pictures: async () => ({ bytes: standInPng(64), standIn: true,
    why: 'live proof: stand-in plate, no fal spend' }),
  describe: async () => ({ text: 'recorded stand-in description' }),
  genPorts });
const env = { records, settings: SERVICE_DEFAULTS, owner: 'doors-live',
  ports: { socialOrders: wiring.ports },
  host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }),
      acquireRunLease: async () => ({ ok: true }),
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } };
const row = JOBS.find((j) => j.id === 'social-order');
const tick = () => socialOrderJobs(env, row, C,
  new Date(now).toISOString(), 'Asia/Dubai');

say('Client file door, live proof: one order, five reels, four files');
say(`start ${new Date(now).toISOString()}; real tools, recorded model `
  + 'calls (writer, seat, picture, two fal clip calls)');
await openSocialOrder(records, { client: C, order: O,
  business: brief.business, count: 5, regulated: false });
await tick();
now += HOUR;
say('\n== the order form: the client attaches files');
const attach = async (name, bytes) => {
  const r = await wiring.ports.attachFile(C, O, { name, bytes });
  say(`${name}: ${r.ok ? `kept as "${r.file.id}" (${r.file.kind}; ${
    JSON.stringify(r.file.facts)}; ${r.file.rights.licence}, held by ${
    r.file.rights.holder})` : `REFUSED: ${r.reasons.join('; ')}`}`);
};
await attach('Souk Mark.json', await tickLottie());
await attach('Souk Bird.riv', birbRive());
await attach('Souk Bottle.glb', cubeGlb());
await attach('Souk Promo.mp4', testClip(6));
await attach('price-list.pdf', Buffer.from('%PDF-1.4 not a model'));
await attach('Too Heavy.glb', cubeGlb(20000));
await attach('Too Short.mp4', testClip(2));
await confirmSocialBrief(records, C, O, brief);
await tick();
now += HOUR;
await markSocialPaid(records, C, O, testPayment({ client: C, order: O,
  amount: 90000, id: 'doors', nowMs: now }));
say('\n== payment: a signed Stripe test-mode event, verified; order paid');
const t0 = Date.now();
// the job machine retries a make step that did not finish (a render
// that ran long); each try is shown
for (let i = 1; i <= 4; i++) {
  const r = await tick();
  say(`make step, try ${i}: ${JSON.stringify(r).slice(0, 300)}`);
  if (r[0]?.state === 'done') break;
  now += HOUR;
}
say(`(made in ${Math.round((Date.now() - t0) / 1000)} s)`);
say(`slot state: ${JSON.stringify(await records.get('job-state',
  `${C}/social-order:${O}`)).slice(0, 900)}`);
const rec = await records.get('social-order', `${C}/${O}`);
say(`\npieces: ${rec.pieces.map((p) => `${p.id}:${p.kind}:${p.status}`)
  .join(' ')}`);
say(`\n== the writer was told the ids:\n${writerLog[0].split(
  '### The client').at(-1).slice(0, 700)}`);

say('\n== what each reel is made of, and ffprobe of the film');
const pieces = path.join(work, 'base', 'pieces', C, O);
for (const p of rec.pieces) {
  const f = p.film ?? {};
  say(`${p.id}: ${f.error ? `ERROR ${f.error}` : `route=${f.route ?? 'studio'
  } uses=${JSON.stringify(f.uses ?? f.made ?? {})} ${f.lengthMs} ms `
    + `${f.width}x${f.height}`}`);
  if (f.clip) say(`   clip: ${JSON.stringify(f.clip)}; checks ${
    JSON.stringify(f.checks)}`);
  const file = path.join(pieces, f.file ?? '');
  if (f.file && fs.existsSync(file)) {
    const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries',
      'stream=codec_name,width,height,nb_frames:format=duration', '-of',
      'compact=p=0', file], { encoding: 'utf8' });
    say(`   ffprobe: ${r.stdout.trim().replace(/\n/g, ' | ')}`);
  }
}
say('\n== the two clip calls, planned and priced by media-gen (nothing sent)');
for (const p of plans) say(JSON.stringify(p));
const ok = rec.pieces.length === 5
  && rec.pieces.every((p) => p.film && !p.film.error);
say(`\nresult: ${ok ? 'all five reels were made' : 'a reel was not made'}`);
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, `${lines.join('\n')}\n`);
process.exit(ok ? 0 : 1);
