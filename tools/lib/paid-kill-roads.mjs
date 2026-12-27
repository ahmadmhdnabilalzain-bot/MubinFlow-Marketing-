// The three paid roads a run can die on, each as the order drives it: the
// real ports, record files and loop; the seats and fal are stand-ins.
import fs from 'node:fs';
import path from 'node:path';
import './gate-testkit.mjs';
import { real } from './paid-kill-fs.mjs';
import { config, emptyReview, withFixed }
  from './gen-loop-testkit.mjs';
import { makeModel3d } from './asset-3d/photo-model.mjs';
import { openGate } from './pre-make.mjs';
import { approvedScript } from './prompt-record-testkit.mjs';
import './logo-tsx.mjs';
import { picturePort } from './logo-symbol-ports.mjs';
import { buildSymbolRequest } from './logo-symbol.mjs';
import { standInGuide, standInIdea } from './logo-symbol-sample.mjs';
import { standInPng } from './social-pictures.mjs';
import { ffmpeg } from './social-genfilm-ffmpeg.mjs';
import { atPlace } from './paid-place.mjs';
import { drawPlaces } from './social-genfilm-draw.mjs';
import { partsPorts } from './social-genfilm-parts-ports.mjs';
import { takeOf } from './people-take.mjs';
import { pictureModel } from './people-render.mjs';
import { genFilmPorts } from './social-genfilm-ports.mjs';
import { paidOnce } from './social-genfilm-paid.mjs';
import { pictureOrStandIn } from './social-pictures.mjs';
import { pictureSteps } from './social-order-picture.mjs';
import { standInReading } from './prompt-write.mjs';
import { stepAsk } from './gen-loop-testkit.mjs';
import { websiteOrder } from './paid-two-order.mjs';
import { makersFor } from './website-makers.mjs';
import { makeImage } from './preview-image.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { jobDir, withUsage, writeCap } from './usage.mjs';

const JOB = 'INT-kill';
const LINE = 'Fresh from the oven at seven, come by.';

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
// DIE_WRITING=k: the run dies while its k-th prompt is being written
let writings = 0;
const die = (c) => c.step !== 'review'
  && (writings += 1) === Number(process.env.DIE_WRITING)
  && process.kill(process.pid, 'SIGKILL');
const seat = async (c) => (die(c), note(c.step), {
  text: c.step === 'review' ? await read(c)
    // the voice writer may add delivery tags only
    : withFixed(c.task, String(c.task).includes('this spoken line') ? LINE
      : `a loaf on a counter, take ${process.pid}`),
  model: c.model, callId: `call-${c.step}`, costUsd: 0 });

const shot = (via) => async ({ jobs, work, http }) => {
  const dir = path.join(work, 'film');
  fs.mkdirSync(dir, { recursive: true });
  const ports = await genFilmPorts({ job: JOB, jobsRoot: jobs, dir,
    brief: {}, via, http, config: config(false), ask: seat });
  const got = await paidOnce(ports, dir, 'film').shot({
    shot: 's1', fn: 'text-to-video', prompt: 'Flour on a marble counter',
    seconds: 3, model: 'happy_wan' });
  writeAtomic(path.join(dir, 'piece.mp4'), got.bytes);
};

const picture = async ({ jobs }) => {
  const dir = jobDir(jobs, JOB);
  const piece = path.join(dir, 'p1.png');
  const steps = pictureSteps({ dir: () => dir, standIns: false,
    make: (_c, _o, w) => pictureOrStandIn({ prompt: w.picture, job: JOB,
      piece: 'p1',
      dir, ratio: '4:5', ask: seat, config: config(false),
      read: reads(false),
      look: async () => ({ ok: true }) }),
    finish: async (_c, _o, _id, _w, r) => {
      writeAtomic(piece, r.bytes);
      return { files: ['p1.png'] };
    } });
  await steps.pictured({}, {}, 'p1', { kind: 'post',
    picture: 'a loaf on a marble counter' });
};

/** One paid door of the film, asked as the film asks it, then filed. */
const door = (name, args, piece = (got) => got.bytes) => async (
  { jobs, work, http }) => {
  const dir = path.join(work, 'film');
  fs.mkdirSync(dir, { recursive: true });
  process.env.ELEVENLABS_API_KEY = 'stand-in';
  const ports = await genFilmPorts({ job: JOB, jobsRoot: jobs, dir,
    brief: {}, via: 'loop', http, config: config(false), ask: seat,
    musicPlanInPlace: true, account: async () => ({ tier: 'creator' }) });
  const got = await paidOnce(ports, dir, 'film')[name](
    typeof args === 'function' ? args(work) : args);
  writeAtomic(path.join(dir, 'piece.mp4'), piece(got));
};

const model3d = async ({ jobs, http }) => {
  const dir = jobDir(jobs, JOB);
  const made = await withUsage({ job: JOB, step: 'model', root: jobs,
    role: 'generation-specialist' }, () =>
  makeModel3d('a baby cot', `${JOB}:cot`, {
    service: 'website', config: config(false), premake: openGate(),
    ask: seat, shelf: { dir, take: true }, folder: { dir, job: JOB },
    views: async () => [{ name: 'front.png', bytes: standInPng() }],
    get: async (url) => Buffer.from((await http({ url, method: 'GET' }))
      .body) }));
  writeAtomic(path.join(dir, 'cot.glb'), made.content);
};

/** One made picture of a loop that counts no takes on a shelf. */
const first = async ({ jobs }) => {
  const dir = jobDir(jobs, JOB);
  const got = await takeOf({ job: JOB, dir, ratio: '4:5',
    model: pictureModel('cast', { width: 1024, height: 1280 }),
    d: { ask: seat, config: config(false), premake: openGate(),
      read: reads(true) } },
  { task: 'Write the prompt of a portrait.', uploads: [] });
  writeAtomic(path.join(dir, 'first.png'), got.bytes);
};

/** One picture of a named piece, asked in `words` (as above), filed as
 * its caller files it; `young`: the age look refuses it. */
export const piecePicture = async (dir, words, ask, loop, o) => {
  const r = await pictureOrStandIn({ prompt: words, job: JOB, dir,
    piece: o.piece, ask, config: loop, look: async () => ({ ok: !o.young }),
    read: async () => ({ people: false, under21: false, why: '' }) });
  if (r.standIn) throw new Error(r.why);
  o.filing();
  r.stored?.();
};

/** The cover as an order shoots it, asked in `words`. */
export const coverShot = async (dir, words, ask, loop) => {
  const steps = pictureSteps({ dir: () => dir, standIns: false,
    make: (_c, _o, w) => pictureOrStandIn({ prompt: w.picture, job: JOB,
      dir, piece: 'p1 cover', ask, config: loop,
      look: async () => ({ ok: true }),
      read: async () => ({ people: false, under21: false, why: '' }) }),
    finish: async () => ({ files: [] }) });
  await steps.pictured({}, {}, 'p1', { kind: 'post', picture: words });
};

/** One take of a named piece, asked in `words` (paid-piece.test.mjs). */
export const pieceTake = async (dir, words, ask, loop, o) => {
  const got = await takeOf({ job: JOB, dir, ratio: '4:5', piece: o.piece,
    model: pictureModel('cast', { width: 1024, height: 1280 }),
    d: { ask, config: loop,
      read: async () => ({ people: true, under21: false, why: '' }) } },
  { task: `Write the prompt of ${words}.`, uploads: [] });
  o.filing();
  got.stored();
};

/** Two candidates of a cast member: the same words, two takes. */
const people = async ({ jobs }) => {
  const dir = jobDir(jobs, JOB);
  const o = { job: JOB, dir, ratio: '4:5',
    model: pictureModel('cast', { width: 1024, height: 1280 }),
    d: { ask: seat, config: config(false), premake: openGate(),
      read: reads(true) } };
  for (const n of [0, 1]) {
    const got = await atPlace(`cast/face/${n}`, () => takeOf(o, {
      task: 'Write the prompt of a portrait.', uploads: [] }));
    writeAtomic(path.join(dir, `candidate-${n}.png`), got.bytes);
  }
};

/** The logo's symbol port: two candidates of one idea, the second drawn
 * from the prompt the first one passed. */
const logo = async ({ jobs }) => {
  const dir = jobDir(jobs, JOB);
  const { request } = buildSymbolRequest(standInIdea(0), 'nano_banana_3',
    standInGuide(path.join(dir, 'guide')));
  const port = picturePort({ job: JOB, dir, maxUsd: 3,
    model: 'nano_banana_3', d: { premake: openGate(), loop: config(false),
      ask: async (c) => (c.step === 'review' && c.carried ? seat(c)
        : { ...await seat(c), text: request.body.prompt }) } });
  const drawn = [await port(request), await port(request)];
  writeAtomic(path.join(dir, 'symbol.png'), drawn.at(-1).bytes);
};

// DIE_READING: the run dies inside a make, at the age reader's call, unsent
const reads = (people) => async () => {
  if (process.env.DIE_READING) process.kill(process.pid, 'SIGKILL');
  return { people, under21: false, why: '' };
};

// the website's concept picture, made by the site's own maker on a made
// order: what a run finds is the order as the run before left it
const sitePicture = async ({ jobs, work, http }) => {
  // loaded here: the website's makers bring the sector bar with them, and
  // the other roads run with no order file
  const [{ stepAsk }, { websiteOrder }, { makersFor }, { makeImage }] =
    await Promise.all([import('./gen-loop-testkit.mjs'),
      import('./paid-two-order.mjs'), import('./website-makers.mjs'),
      import('./preview-image.mjs')]);
  const dir = path.join(work, 'site');
  const file = path.join(dir, 'order.json');
  if (!fs.existsSync(file)) websiteOrder(dir);
  // a website maker, not a call of the people door
  const concepts = makersFor({ live: true, jobsRoot: jobs,
    loop: config(false),
    wordmark: path.join(dir, 'wm.png'), premake: openGate(),
    ask: stepAsk(seat), image: (a) => makeImage(a, { http,
      check: { notes: [], sections: [] } }) })['website-concept-pictures'];
  const got = await concepts({ file, jobNumber: JOB,
    order: JSON.parse(fs.readFileSync(file, 'utf8')) });
  if (got.ok === false) throw new Error(got.message);
};

/** One place of a film's parts, its counts on file as the film's are. */
const parts = async ({ jobs }) => {
  const dir = jobDir(jobs, JOB);
  const file = path.join(dir, 'made.json');
  // only an absent file is a first run: a failed read is never one
  let made = { places: [{ name: 'bakery', look: 'warm' }], shotList: [],
    look: { light: 'soft', colour: 'warm' } };
  try { made = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  const ports = partsPorts({ job: JOB, jobsRoot: jobs, dir, ask: seat,
    doors: { config: config(false), premake: openGate(),
      read: reads(false) } });
  await drawPlaces({ dir, id: 'p1', film: {}, made,
    keep: () => writeAtomic(file, JSON.stringify(made)),
    pay: () => {}, d: { parts: { ...ports, price: 0.1,
      judge: async () => ({ believed: true }) } } });
};

export const ROADS = { 'site-picture': sitePicture, parts, people,
  first, logo, 'film-direct': shot('direct'),
  'film-loop': shot('loop'), picture, model3d,
  restyle: door('restyle', { mode: 'restyle', prompt: 'At dusk',
    source: Buffer.from('\0\0\0\x18ftypisom-a-clip'), seconds: 5,
    ratio: '9:16' }),
  speech: door('speech', { text: LINE, voice: 'made-up-voice',
    language: 'en' }),
  music: door('music', { prompt: 'Calm oud', seconds: 8 }),
  words: door('voiceCheck', (work) => ({ bytes: fs.readFileSync(
    path.join(work, 'voice.mp3')), text: LINE, language: 'en', seconds: 3 }),
  (got) => Buffer.from(got.heard ?? '')) };

/** Where each road files its piece. */
export const PIECE = { parts: `jobs/internal/${JOB}/p1-place-1.png`,
  'film-direct': 'film/piece.mp4',
  'film-loop': 'film/piece.mp4',
  model3d: `jobs/internal/${JOB}/cot.glb`, restyle: 'film/piece.mp4',
  logo: `jobs/internal/${JOB}/symbol.png`,
  speech: 'film/piece.mp4', music: 'film/piece.mp4',
  words: 'film/piece.mp4',
  picture: `jobs/internal/${JOB}/p1.png`,
  'site-picture': 'site/pictures/website-concept-pictures-c1.png' };

/** What a run finds before it starts: the order's own answered writer
 * call, which a film render names. */
export function seed(work) {
  const dir = jobDir(path.join(work, 'jobs'), JOB);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'usage.jsonl'), `${JSON.stringify({
    outcome: 'ok', delivered: true, step: 'social-film-draft',
    pool: { segments: [{ id: 'x' }] }, callId: 'call-seed' })}\n`);
  writeCap(dir, 3);
  const film = path.join(work, 'film');
  fs.mkdirSync(film, { recursive: true });
  approvedScript(film, LINE);
  ffmpeg(['-f', 'lavfi', '-i', 'sine=duration=3',
    path.join(work, 'voice.mp3')]);
}
