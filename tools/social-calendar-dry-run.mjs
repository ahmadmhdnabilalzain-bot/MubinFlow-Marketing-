#!/usr/bin/env node
// A package-2 social order on fakes, from the first-day choice and the
// verified payment to a shown month (LEDGER 4wm, 4wg): no paid call and
// no real order. The writer, the seat, the pictures, the studio render
// and the generated film's doors are fakes; the calendar, the hashtag
// check, the making window, the review clock and the job are the real
// code. The records are left in a run folder for the app to show.
//   node --import tsx tools/social-calendar-dry-run.mjs <run-folder>
//     [package 1 or 2, default 2]
import 'tsx';
import { standInArabic } from './lib/social-arabic.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { standInPng } from './lib/social-pictures.mjs';
import { fakePorts, SPOKEN } from './lib/genfilm-fakes.mjs';
import { testPayment } from './lib/social-order-pay.mjs';
import { REAL } from './lib/social-film.mjs';
import { socialOrderWiring } from './lib/social-order-wiring.mjs';
import { dryAgents } from './lib/social-calendar-dry-agents.mjs';
import * as ws from '../packages/worker-service/src/index.ts';
import { socialOrderJobs }
  from '../packages/worker-service/src/social-order.ts';
import { JOBS } from '../packages/worker-service/src/jobs-table.ts';
import { SERVICE_DEFAULTS }
  from '../packages/worker-service/src/settings.ts';
import { queuedMessages }
  from '../packages/worker-service/src/client-messages.ts';
import { capacityOf }
  from '../packages/worker-service/src/social-window.ts';
import { floorOf }
  from '../packages/worker-service/src/social-calendar.ts';
import { CLIENT } from '../packages/pilot/tests/kit.ts';

const root = path.resolve(import.meta.dirname, '..');
const folder = path.resolve(process.argv[2] ?? '');
if (!process.argv[2]) throw new Error('give the run folder');
const order = 'o1';
const pkg = JSON.parse(fs.readFileSync(path.join(root,
  'org/packages.json'), 'utf8')).packages.find(
  (p) => p.id === `social-package-${process.argv[3] ?? 2}`);
const two = pkg.id.endsWith('2');
const out = (k, v) => console.log(`${k}: ${typeof v === 'string' ? v
  : JSON.stringify(v)}`);
const iso = (ms) => new Date(ms).toISOString();
const HOUR = 3_600_000;
const T_INTAKE = Date.parse('2026-12-21T05:00:00Z');
const T_PAID = Date.parse('2026-12-21T08:00:00Z');

if (!fs.existsSync(path.join(folder, 'service'))) {
  const r = spawnSync('npx', ['tsx', 'scripts/make-demo-run.ts', folder],
    { cwd: path.join(root, 'apps/web'), encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
}
const { fileRecords, openSocialOrder, confirmSocialBrief, markSocialPaid,
  offerFirstDay, setFirstDay, setSplit } = ws;
const recs = fileRecords(path.join(folder, 'service'));

out('package', { id: pkg.id, perPeriod: pkg.perPeriod,
  videoChoice: pkg.videoChoice,
  piecesPerMonth: pkg.piecesPerMonth });
await openSocialOrder(recs, { client: CLIENT, order, business:
  'Kestrel Bakery', count: pkg.piecesPerMonth, regulated: false,
perPeriod: pkg.perPeriod });
await confirmSocialBrief(recs, CLIENT, order, { business: 'Kestrel Bakery',
  sector: 'bakery', goals: 'sourdough orders', tone: 'warm', days: [] });

// 1a. intake: the client's split of the 16 videos (4wn)
if (two) {
  out('intake.split-refused', await setSplit(recs, CLIENT, order, 5, 5));
  out('intake.split', await setSplit(recs, CLIENT, order, 6, 10));
}
// 1b. intake: the first publishing day
const now0 = iso(T_INTAKE);
const offer = await offerFirstDay(recs, CLIENT, order, now0);
out('intake.before-payment', { note: offer.note,
  earliestIfYouPayNow: offer.earliest });
const early = await setFirstDay(recs, CLIENT, order, '2026-12-22', now0);
out('intake.refused', early);
const slow = await offerFirstDay(recs, CLIENT, order, now0,
  { ahead: 140, perHour: 3 });
out('intake.capacity', { moved: slow.moved, earliest: slow.earliest,
  why: (await recs.get('social-capacity', `${CLIENT}/${order}`))?.why });
out('intake.capacity-ok', capacityOf(now0, two ? { ...pkg.perPeriod, motion: 6,
  cinematic: 10 } : pkg.perPeriod, { ahead: 0, perHour: 12 }));
const chosen = await setFirstDay(recs, CLIENT, order, '2026-12-28', now0);
out('intake.chosen', chosen);

// 2. payment: a signed test-mode event through the real verify path
const pay = testPayment({ client: CLIENT, order, amount: 800_000,
  id: 'dry1', nowMs: T_PAID });
await markSocialPaid(recs, CLIENT, order, pay);
out('payment', { paid: pay.paid, at: pay.event.at });

// 3. the making: all 24 at once on fakes
const sample = path.join(folder, 'sample.mp4');
spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i',
  'testsrc2=size=270x480:rate=15:duration=2', '-pix_fmt', 'yuv420p',
  sample]);
const { agents, log, picture } = dryAgents();
const ports = fakePorts(log.calls);
ports.join = async (files, o) => { fs.copyFileSync(sample, o); };
const render = async ({ id, dir }) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(sample, path.join(dir, `${id}.mp4`));
  fs.writeFileSync(path.join(dir, `${id}-sheet.png`), standInPng());
  return { ok: true, film: path.join(dir, `${id}.mp4`),
    sheet: path.join(dir, `${id}-sheet.png`),
    measures: { lengthMs: 2000, framesWritten: 30 }, frames: [0, 1000] };
};
const wired = await socialOrderWiring({ arabicGate: standInArabic,
  records: recs, model: 'fake',
  base: folder, jobsRoot: path.join(folder, 'jobs'), agents,
  pictures: picture, motion: { refusal: REAL.refusal, render },
  catalogue: 'CATALOGUE', describe: async () => ({ text: 'DESCRIPTION' }),
  genPorts: async () => ports });
process.env.MARKETING_ZIPS_DIR = path.join(folder, 'zips');
const env = { records: recs, settings: SERVICE_DEFAULTS, owner: 'dry',
  ports: { socialOrders: wired.ports }, host: { run: {}, ports: {
    notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }),
      acquireRunLease: async () => ({ ok: true }),
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } };
const row = JOBS.find((j) => j.id === 'social-order');
const t0 = Date.now();
await socialOrderJobs(env, row, CLIENT, iso(T_PAID), 'Asia/Dubai');
out('making', { wallMs: Date.now() - t0, maxAtOnce: log.max,
  pictures: log.pictures, hashtagRefusals: log.refused });

// 4. what the client has now
const rec = await recs.get('social-order', `${CLIENT}/${order}`);
const mk = rec.making;
out('window', { paidAt: mk.paidAt, deadline: mk.deadline,
  hoursToDeadline: (Date.parse(mk.deadline) - Date.parse(mk.paidAt))
    / HOUR, made: mk.made, total: mk.total, shownAt: mk.shownAt });
out('first-day', rec.firstDay);
const floor = Date.parse(floorOf(iso(T_PAID)));
const week = (d) => Math.floor((Date.parse(d) - Date.parse(rec.firstDay))
  / (7 * 24 * HOUR));
console.log('\nid  platform   form       day         time  hashtags');
for (const p of rec.pieces) {
  console.log(`${p.id.padEnd(3)} ${p.platform.padEnd(10)} ${p.form
    .padEnd(10)} ${p.day} ${p.time}  ${p.hashtags.join(' ')}`);
}
const LETTER = { static: 'S', carousel: 'K', motion: 'M', cinematic: 'C' };
const mix = [0, 1, 2, 3].map((w) => rec.pieces.filter((p) => week(p.day)
  === w).map((p) => LETTER[p.form]).sort().join(''));
const total = Object.fromEntries(Object.keys(LETTER).map((f) => [f,
  rec.pieces.filter((p) => p.form === f).length]));
out('\ntotals', total);
out('weekly mix (S static, K carousel, M motion, C cinematic)', mix);
out('first slot not before payment + 5 working days', rec.pieces.every((p) =>
  Date.parse(p.publishAt) >= floor));
out('floor', iso(floor));
out('first post', rec.pieces.map((p) => p.publishAt).sort()[0]);
out('stories', rec.stories.length);
out('review clocks', { shownAt: [...new Set(rec.pieces.map(
  (p) => p.shownAt))], statuses: [...new Set(rec.pieces.map(
  (p) => p.status))], closesAt: iso(Date.parse(mk.shownAt)
  + 48 * HOUR) });
const msgs = await queuedMessages(recs, CLIENT);
for (const m of msgs) out(`message ${m.key}`, { kind: m.kind,
  link: m.link, en: m.en });
out('pieces on disk', fs.readdirSync(path.join(folder, 'pieces', CLIENT,
  order)).length);
