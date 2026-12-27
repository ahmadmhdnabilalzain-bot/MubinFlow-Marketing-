// One run of a piece's road in its own process, for paid-piece.test.mjs:
// `node --import tsx paid-piece-run.mjs <road> <root> <kill>`. With `kill`
// the run dies while fetching what it bought. WORDS are the run's words.
import fs from 'node:fs';
import path from 'node:path';
import { fakeFal } from './paid-kill-fal.mjs';

const [road, root, kill] = process.argv.slice(2);
const fal = fakeFal(path.join(root, 'fal.log'));
const http = async (o) => {
  if (kill === 'fetch' && o.url.includes('files.fal.media')) {
    process.kill(process.pid, 9);
  }
  // REFUSE: the vendor turns this run's ask down: nothing is bought
  if (process.env.REFUSE && o.method === 'POST') {
    return { status: 422, headers: { 'content-type': 'application/json' },
      body: new TextEncoder().encode('{"detail":"refused"}') };
  }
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

// NOPIECE: a run from before pieces were named (an order on its way)
const name = process.env.NOPIECE ? undefined : 'p1';
// 'after': dies with the piece returned and not yet filed
const filing = () => kill === 'after' && process.kill(process.pid, 9);

const picture = async () => {
  const { piecePicture } = await import('./paid-kill-roads.mjs');
  const dir = jobDir(jobs, JOB);
  await piecePicture(dir, WORDS, seat(dir), config(false),
    { piece: name, filing, young: Boolean(process.env.YOUNG) });
};

const take = async () => {
  const { pieceTake } = await import('./paid-kill-roads.mjs');
  const dir = jobDir(jobs, JOB);
  await pieceTake(dir, WORDS, seat(dir), config(false),
    { piece: name, filing });
};

const film = async () => {
  const { genFilmPorts } = await import('./social-genfilm-ports.mjs');
  const { paidOnce } = await import('./social-genfilm-paid.mjs');
  const dir = path.join(work, 'film');
  fs.mkdirSync(dir, { recursive: true });
  const ports = await genFilmPorts({ job: JOB, jobsRoot: jobs, dir,
    brief: {}, via: 'direct', http, config: config(false), ask: seat(dir) });
  const door = ports.shot;
  // 'after': the run dies when the door has returned, nothing filed
  const shot = async (a) => {
    const got = await door(a);
    if (kill === 'after') process.kill(process.pid, 9);
    return got;
  };
  await paidOnce({ ...ports, shot }, dir, 'film').shot({ shot: 's1',
    fn: 'text-to-video', prompt: WORDS, seconds: 3, model: 'happy_wan' });
};

// the order's own cover road: pictureSteps keeps the shot, then finishes
const cover = async () => {
  const { coverShot } = await import('./paid-kill-roads.mjs');
  const dir = jobDir(jobs, JOB);
  await coverShot(dir, WORDS, seat(dir), config(false));
};

// a number as `kill`: the run dies at that write
const { killAt, writes } = await import('./paid-kill-fs.mjs');
killAt(work, Number(kill) || 0);
let out = { ok: true };
try {
  await { picture, take, film, cover }[road]();
} catch (e) { if (process.env.DBG) console.log(e.stack);
  out = { ok: false, why: String(e?.message ?? e) }; }
console.log(`@@${JSON.stringify({ ...out,
  ...(process.env.COUNT && { writes: writes() }) })}`);
process.exit(0);
