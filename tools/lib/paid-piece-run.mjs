// One run of a piece's road in its own process, for paid-piece.test.mjs:
// `node --import tsx paid-piece-run.mjs <road> <root> <kill>`. With `kill`
// the run dies while fetching what it bought. WORDS are the run's words.
import fs from 'node:fs';
import path from 'node:path';
import { fakeFal } from './paid-kill-fal.mjs';

const [road, root, kill] = process.argv.slice(2);
const fal = fakeFal(path.join(root, 'fal.log'));
const http = async (o) => {
  if (kill && o.url.includes('files.fal.media')) process.kill(process.pid, 9);
  return fal(o);
};
globalThis.fetch = async (url, o = {}) => {
  const g = await http({ url: String(url), method: o.method ?? 'GET' });
  return new Response(g.body, { status: g.status, headers: g.headers });
};
const work = path.join(root, 'work');
const jobs = path.join(work, 'jobs');
Object.assign(process.env, { MF_JOBS_ROOT: jobs, FAL_KEY: 'stand-in',
  MARKETING_PAID_JOBS: path.join(work, 'paid-jobs') });
const JOB = 'INT-kill';
const WORDS = process.env.WORDS;
const { config, emptyReview, withFixed } = await import(
  './gen-loop-testkit.mjs');
const { jobDir } = await import('./usage.mjs');

const note = (dir, step) => fs.appendFileSync(path.join(dir, 'usage.jsonl'),
  `${JSON.stringify({ outcome: 'ok', delivered: true,
    step: `social-picture-${step}`, pool: { segments: [{ id: 'x' }] },
    callId: `call-${step}-${process.pid}` })}\n`);

/** The writer and reviewer: WORDS drafted, everything followed. */
const seat = (dir) => async (c) => {
  const { standInReading } = await import('./prompt-write.mjs');
  note(dir, c.step);
  const read = async () => JSON.stringify({
    ...JSON.parse((await emptyReview(c)).text),
    followed: JSON.parse(standInReading(
      { draft: '', maker: 'nano_banana_3' }).text).followed });
  return { model: c.model, callId: `call-${c.step}-${process.pid}`, costUsd: 0,
    text: c.step === 'review' ? await read() : withFixed(c.task, WORDS) };
};

const picture = async () => {
  const { pictureOrStandIn } = await import('./social-pictures.mjs');
  const dir = jobDir(jobs, JOB);
  const r = await pictureOrStandIn({ prompt: WORDS, job: JOB, dir,
    piece: 'p1', ask: seat(dir), config: config(false),
    read: async () => ({ people: false, under21: false, why: '' }),
    look: async () => ({ ok: true }) });
  if (r.standIn) throw new Error(r.why);
};

const take = async () => {
  const { takeOf } = await import('./people-take.mjs');
  const { pictureModel } = await import('./people-render.mjs');
  const dir = jobDir(jobs, JOB);
  const got = await takeOf({ job: JOB, dir, ratio: '4:5', piece: 'p1',
    model: pictureModel('cast', { width: 1024, height: 1280 }),
    d: { ask: seat(dir), config: config(false),
      read: async () => ({ people: true, under21: false, why: '' }) } },
  { task: `Write the prompt of ${WORDS}.`, uploads: [] });
  got.stored();
};

const film = async () => {
  const { genFilmPorts } = await import('./social-genfilm-ports.mjs');
  const { paidOnce } = await import('./social-genfilm-paid.mjs');
  const dir = path.join(work, 'film');
  fs.mkdirSync(dir, { recursive: true });
  const ports = await genFilmPorts({ job: JOB, jobsRoot: jobs, dir,
    brief: {}, via: 'direct', http, config: config(false), ask: seat(dir) });
  await paidOnce(ports, dir, 'film').shot({ shot: 's1',
    fn: 'text-to-video', prompt: WORDS, seconds: 3, model: 'happy_wan' });
};

let out = { ok: true };
try {
  await { picture, take, film }[road]();
} catch (e) { if (process.env.DBG) console.log(e.stack);
  out = { ok: false, why: String(e?.message ?? e) }; }
console.log(`@@${JSON.stringify(out)}`);
process.exit(0);
