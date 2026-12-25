#!/usr/bin/env node
// Live proof of the design step (LEDGER 4kg, 4vy, 4lc; cap map group
// social-static): one real social order through the coded flow (the job
// machine, the wiring, the seams, the writer on the session with the
// knowledge door, the creative director, the zip) in which the maker
// chooses the design of its posts: family, headline runs, look, overlay,
// trend layout, sizes, variants, a loop, a person kept across a set.
// The order's pictures are drawn in code (the loop's final render is
// held by 4ts, so the fal path makes only stand-ins); the people door is
// the real loop. A held family is reached by the studio proof flag.
//   node --import tsx tools/social-design-live.mjs <a|b|c> [out-dir]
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
import { liveOrders } from './lib/social-design-orders.mjs';

const which = process.argv[2] ?? 'a';
const spec = liveOrders[which];
if (!spec) throw new Error(`order "${which}" is a, b or c`);
const repo = path.resolve(import.meta.dirname, '..');
const out = path.resolve(process.argv[3]
  ?? `${repo}/lab/reach/social-design/${which}`);
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'sd-live-'));
process.env.MARKETING_ZIPS_DIR = path.join(work, 'zips');
process.env.MF_JOBS_ROOT = path.join(work, 'jobs');
const C = spec.client, O = `o-${which}`, HOUR = 3_600_000;
let now = Date.parse('2026-12-21T08:00:00Z');
const lines = [];
const say = (s = '') => { lines.push(s); console.log(s); };
const log = { repairs: [], verdicts: [] };

const { sdkSession, doorSession, runnerSocialAgents } = await import(
  '../packages/runner/src/index.ts');
const model = 'claude-sonnet-5-6';
const real = runnerSocialAgents({ root: repo, model,
  session: doorSession(sdkSession(), { model, estimateUsd: 0.12 }),
  limits: { maxTurns: 12, maxSeconds: 300, maxCostMicros: 600_000 } });
const agents = { ...real,
  write: async (...a) => { log.winners = a[4]; const r = await real.write(
    ...a); log.writes = r; return r; },
  repair: async (b, p, why, cat) => { log.repairs.push({ why });
    console.log(`REPAIR ${p.day}: ${why.join(' / ').slice(0, 600)}`);
    return real.repair(b, p, why, cat); },
  seat: async (b, p, who, film, pics) => { const r = await real.seat(b, p,
    who, film, pics); log.verdicts.push({ day: p.day, seat: who,
    answer: r }); console.log(`SEAT ${who} ${p.day}: ${JSON.stringify(r)
    .slice(0, 600)}`); return r; } };

const records = memoryRecords();
await records.put('social-brand', `${C}/${O}`, spec.brand);
await records.put('social-performance', `${C}/${O}`, { synthetic: true,
  rows: spec.performance });
const art = (n) => { const f = path.join(work, `art-${n}.png`);
  const [c0, c1] = spec.art;
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i',
    `gradients=s=1080x1350:c0=${c0}:c1=${c1}:x0=0:y0=0:x1=1080:y1=1350:`
    + 'n=2:speed=0.00001,format=rgb24', '-frames:v', '1', f]);
  return fs.readFileSync(f); };
let drawn = 0;
const wiring = await socialOrderWiring({ records, model, agents,
  base: path.join(work, 'base'), jobsRoot: process.env.MF_JOBS_ROOT,
  proof: true, catalogue: '', briefOf: async () => spec.brief,
  pictures: async () => ({ bytes: art(drawn++), standIn: false }) });
const env = { records, settings: SERVICE_DEFAULTS, owner: 'sd-live',
  ports: { socialOrders: wiring.ports },
  host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }),
      acquireRunLease: async () => ({ ok: true }),
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } };
const row = JOBS.find((j) => j.id === 'social-order');
const tick = async () => {
  const r = await socialOrderJobs(env, row, C, new Date(now)
    .toISOString(), 'Asia/Dubai');
  console.log(`TICK ${JSON.stringify(r).slice(0, 500)}`);
  return r;
};
const state = () => records.get('social-order', `${C}/${O}`);

say(`Live proof of the design step: order ${which}, ${spec.brief.business}`);
await openSocialOrder(records, { client: C, order: O,
  business: spec.brief.business, count: spec.count, regulated: false });
await tick(); now += HOUR;
await confirmSocialBrief(records, C, O, spec.brief);
await tick(); now += HOUR;
await markSocialPaid(records, C, O, testPayment({ client: C, order: O,
  amount: 90000, id: `sd-${which}`, nowMs: now }));
say('payment: a signed Stripe test-mode event, verified; order paid');
await tick();
let rec = await state();
say(`first set: ${rec.pieces.map((p) => `${p.id}:${p.kind}:${p.status}`)
  .join(' ')}`);
now += HOUR;
for (const p of await socialPieces(records, C, O)) {
  if (p.status === 'waiting') await recordSocialAct(records, C, O,
    { piece: p.id, kind: 'approve' }, new Date(now).toISOString());
}
for (let i = 0; i < 4 && !(rec = await state()).done; i++) {
  await tick(); now += 6 * HOUR;
}
rec = await state();
say(`final: ${rec.pieces.map((p) => `${p.id}:${p.kind}:${p.status}`)
  .join(' ')} done=${rec.done}`);

fs.mkdirSync(out, { recursive: true });
const dirOf = path.join(work, 'base', 'pieces', C, O);
fs.writeFileSync(path.join(out, 'order-record.json'),
  JSON.stringify(rec, null, 1));
fs.writeFileSync(path.join(out, 'writer-output.json'),
  JSON.stringify(log, null, 1));
const jobs = path.join(work, 'jobs', 'internal');
const usage = fs.readdirSync(jobs).flatMap((j) => {
  const f = path.join(jobs, j, 'usage.jsonl');
  return fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim()
    .split('\n').map((l) => JSON.parse(l)) : [];
});
fs.writeFileSync(path.join(out, 'usage.jsonl'),
  usage.map((u) => JSON.stringify(u)).join('\n'));
const door = usage.find((u) => u.pool?.segments?.length);
const segs = door?.pool.segments.map((g) => `${g.id}@${g.sha.slice(0, 8)}`)
  ?? [];
const inRules = fs.readFileSync(path.join(repo, 'pool/social-content/rules'
  + '/skills/social-design/SKILL.md'), 'utf8').includes(
  '# Social design options');
say(`door: the writer's call carried the segments ${segs.join(', ')}; the `
  + `rules segment holds "Social design options": ${inRules}`);
const total = usage.filter((u) => u.outcome === 'ok')
  .reduce((n, u) => n + Number(u.costUsd || 0), 0);
say(`usage lines ${usage.length}; metered USD ${total.toFixed(4)}`);
say('winners given to the writer: '
  + JSON.stringify(log.winners ?? []));
say('--- the pieces');
for (const p of rec.pieces) {
  say(`${p.id} ${p.kind} ${p.day} standIn=${p.standIn}`);
  say(`  EN: ${p.caption.en}`);
  say(`  files: ${p.files.join(', ')}`);
  say(`  design: ${JSON.stringify(p.design ?? null)}`);
  for (const f of p.files) {
    const s = fs.statSync(path.join(dirOf, f)).size;
    if (/^p\d+(-ar)?\.png$/.test(f) || /loop\.mp4$/.test(f)) {
      fs.copyFileSync(path.join(dirOf, f), path.join(out, f));
    }
    say(`    ${f} ${s} bytes`);
  }
}
say(`repairs sent back to the writer: ${log.repairs.length}`
  + (log.repairs.length ? ` (${log.repairs.map((r) => r.why.join(' / ')
    .slice(0, 140)).join(' || ')})` : ''));
for (const v of log.verdicts) say(`seat ${v.seat} ${v.day}: ${
  JSON.stringify(v.answer).slice(0, 200)}`);
const zips = fs.existsSync(process.env.MARKETING_ZIPS_DIR)
  ? fs.readdirSync(path.join(process.env.MARKETING_ZIPS_DIR, C)) : [];
say(`delivery zip kept: ${zips.join(', ') || 'none'}`);
fs.writeFileSync(path.join(out, 'run.txt'), `${lines.join('\n')}\n`);
