// One run of the film's piece row in its own process: the real caller
// (partAnswered), the real parts door (filmParts), the real paid door
// for the making; the provider is a log. `node --import tsx
// paid-parts-walk-run.mjs <seed|walk> <root> <killAt>`.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { killAt, real, writes } from './paid-kill-fs.mjs';
import { jobHome } from './job-home.mjs';

const [mode, root, at] = process.argv.slice(2);
export const JOB = 'walk-job';
const work = path.join(root, 'work');
const jobsRoot = path.join(work, 'jobs');
const folder = jobHome(jobsRoot, JOB);
const sends = path.join(root, 'sends.log');
Object.assign(process.env, { MF_JOBS_ROOT: jobsRoot, MF_USAGE_JOB: JOB,
  MARKETING_PAID_JOBS: path.join(work, 'paid-jobs') });

const { paidCall } = await import('./paid-call.mjs');
const { sending } = await import('./paid-mark.mjs');
const { paidDirFor, saveWhole } = await import('./paid-jobs.mjs');
const { clientSeams } = await import('./social-order-client.mjs');
const pkg = (f) => new URL(`../../packages/${f}`, import.meta.url).href;
const { partAnswered, partNote } = await import(
  pkg('worker-service/src/social-remake.ts'));
const { fileRecords } = await import(
  pkg('worker-service/src/records.ts'));

/** What the provider does with a part the first time. */
const FIRST = { A: 'lost', B: 'refused', C: 'done' };

async function buy(part) {
  const got = await paidCall({ jobs: process.env.MARKETING_PAID_JOBS,
    key: `walk-${part}`, piece: `p1 ${part}`, kind: 'json',
    look: async () => ({ state: 'unknown', why: 'n/a' }),
    send: async () => {
      sending();
      real.appendFileSync(sends, `${part}\n`);
      const how = mode === 'seed' ? FIRST[part] : 'done';
      if (how === 'lost') return { state: 'lost', why: 'no answer' };
      if (how === 'refused') {
        return { state: 'refused', why: 'not allowed', no: { ok: false,
          code: 'render-refused', message: 'not allowed' } };
      }
      return { done: [Buffer.from('{"made":1}')] };
    } });
  return got.state;
}

const parts = clientSeams({ jobsRoot, jobOf: () => JOB }).parts;
const rowFile = path.join(work, 'alarms.json');
const rows = () => JSON.parse(fs.readFileSync(rowFile, 'utf8'));
const store = {
  get: async (_c, _col, id) => (rows()[id]
    ? { ok: true, version: 1, record: rows()[id] }
    : { ok: false, code: 'not-found' }),
  replace: async (_c, _col, record) => {
    const all = rows();
    all[`talk-held/${record.subject}`] = record;
    // the real store writes whole or not at all
    saveWhole(rowFile, JSON.stringify(all));
    return { ok: true };
  },
};
const records = fileRecords(path.join(work, 'records'));
const KEY = 'c1/o1';

async function seed() {
  fs.mkdirSync(folder, { recursive: true });
  writeAtomic(path.join(folder, 'order.json'),
    JSON.stringify({ orderId: JOB, sector: 'software', signed: [] }));
  for (const part of Object.keys(FIRST)) await buy(part);
  writeAtomic(rowFile, JSON.stringify({ 'talk-held/film p1': {
    subject: 'film p1', goOns: 1, figures: 'held' } }));
  await records.put('social-order', KEY, { step: 'x', pieces: [{ id: 'p1',
    status: 'held', check: 'unprepared', reasons: ['a part is missing'],
    film: { unprepared: true }, talkHeld: [{ alarm: 'film p1',
      matter: 'part-missing/p1', at: '2026-12-01T00:00:00.000Z' }] }] });
}

/** What the order's tick does with its held piece. */
async function walk() {
  const rec = await records.get('social-order', KEY);
  const p = rec.pieces[0];
  if (!partNote(p)) return;
  const c = { client: 'c1', order: 'o1', at: '2026-12-02T00:00:00.000Z',
    rec, e: { records, host: { ports: { store } } },
    p: { parts, remake: async () => {
      for (const part of Object.keys(FIRST)) await buy(part);
      return { files: ['p1.mp4'], film: { file: 'p1.mp4' } };
    } } };
  await partAnswered(c, p, { plain: (x) => x, carry: async (_c, x) => {
    x.check = 'passed';
  } });
  await records.put('social-order', KEY, rec);
}

if (mode === 'walk') killAt(work, Number(at));
await (mode === 'seed' ? seed() : walk());
real.writeSync(1, `\n@@${JSON.stringify({ writes: writes(),
  dir: paidDirFor(folder) })}\n`);
process.exit(0);
