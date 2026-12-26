// The three paid roads a run can die on, each as the order drives it: the
// real ports, record files and loop; the seats and fal are stand-ins.
import fs from 'node:fs';
import path from 'node:path';
import './gate-testkit.mjs';
import { real } from './paid-kill-fs.mjs';
import { config, emptyReview, withFixed } from './gen-loop-testkit.mjs';
import { genFilmPorts } from './social-genfilm-ports.mjs';
import { paidOnce } from './social-genfilm-paid.mjs';
import { pictureOrStandIn } from './social-pictures.mjs';
import { pictureSteps } from './social-order-picture.mjs';
import { standInReading } from './prompt-write.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { jobDir } from './usage.mjs';

const JOB = 'INT-kill';

// the line a real seat's call leaves, which a render names (4tz)
function note(step) {
  real.appendFileSync(path.join(process.env.MF_JOBS_ROOT, 'internal', JOB,
    'usage.jsonl'), `${JSON.stringify({ outcome: 'ok', delivered: true,
    step: `social-picture-${step}`, pool: { segments: [{ id: 'x' }] },
    callId: `call-${step}` })}\n`);
}

// a real seat words a draft anew on each run; its review asks nothing
const read = async (c) => {
  const got = JSON.parse((await emptyReview(c)).text);
  const { followed } = JSON.parse(standInReading(
    { draft: '', maker: 'nano_banana_3' }).text);
  return JSON.stringify({ ...got, followed });
};
const seat = async (c) => (note(c.step), {
  text: c.step === 'review' ? await read(c)
    : withFixed(c.task, `a loaf on a counter, take ${process.pid}`),
  model: c.model, callId: `call-${c.step}`, costUsd: 0 });

const shot = (via) => async ({ jobs, work, http }) => {
  const dir = path.join(work, 'film');
  fs.mkdirSync(dir, { recursive: true });
  const ports = await genFilmPorts({ job: JOB, jobsRoot: jobs, dir,
    brief: {}, via, http, config: config(false), ask: seat });
  const got = await paidOnce({ shot: ports.shot }, dir, 'film').shot({
    shot: 's1', fn: 'text-to-video', prompt: 'Flour on a marble counter',
    seconds: 3, model: 'happy_wan' });
  writeAtomic(path.join(dir, 'piece.mp4'), got.bytes);
};

const picture = async ({ jobs }) => {
  const dir = jobDir(jobs, JOB);
  const piece = path.join(dir, 'p1.png');
  const steps = pictureSteps({ dir: () => dir, standIns: false,
    make: (_c, _o, w) => pictureOrStandIn({ prompt: w.picture, job: JOB,
      dir, ratio: '4:5', ask: seat, config: config(false),
      read: async () => ({ people: false, under21: false, why: '' }),
      look: async () => ({ ok: true }) }),
    finish: async (_c, _o, _id, _w, r) => {
      writeAtomic(piece, r.bytes);
      return { files: ['p1.png'] };
    } });
  await steps.pictured({}, {}, 'p1', { kind: 'post',
    picture: 'a loaf on a marble counter' });
};

export const ROADS = { 'film-direct': shot('direct'),
  'film-loop': shot('loop'), picture };

/** Where each road files its piece. */
export const PIECE = { 'film-direct': 'film/piece.mp4',
  'film-loop': 'film/piece.mp4',
  picture: `jobs/internal/${JOB}/p1.png` };

/** What a run finds before it starts: the order's own answered writer
 * call, which a film render names. */
export function seed(work) {
  const dir = jobDir(path.join(work, 'jobs'), JOB);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'usage.jsonl'), `${JSON.stringify({
    outcome: 'ok', delivered: true, step: 'social-film-draft',
    pool: { segments: [{ id: 'x' }] }, callId: 'call-seed' })}\n`);
}
