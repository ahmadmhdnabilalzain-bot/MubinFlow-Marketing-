// The paid ports of the symbol road, through the doors the picture
// orders use: the fal picture by the typed plan of packages/media-gen,
// the judge and the letter reader as metered Claude seats. Every call
// is under the order's job and its usage gateway. While judging or
// picture making is held the port refuses: nothing answers in its
// place. `d` replaces the network seams (tests).
import './logo-tsx.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { loopConfig } from './gen-loop-config.mjs';
import { judgingOpenHere } from './judging-hold.mjs';
import { paidJobsDir, keptThenLetGo } from './paid-jobs.mjs';
import { config, premake } from './pre-make.mjs';
import { READER } from './people-read.mjs';
import { sha } from './logo-symbol.mjs';
import { letterName } from './lettering-pick.mjs';

const ACTIONS = ['logo-mark'];
const src = (p) => new URL(`../../packages/${p}`, import.meta.url).href;
const HELD = 'judging is held (4ts): no seat answers';

/** The call under the job's meter. */
async function metered(job, step, role, fn) {
  const { withUsage } = await import('./usage.mjs');
  return withUsage({ actions: ACTIONS, job, step, role,
    service: 'logo-and-identity' }, fn);
}

/** One metered seat call; `d.ask` stands in for the network. */
async function seat({ job, d }, step, role, call) {
  if (d.ask) return d.ask(call);
  if (!judgingOpenHere()) throw new Error(HELD);
  const { claudeAsk } = await import('./claude-ask.mjs');
  return metered(job, step, role, () => claudeAsk({ ...call,
    actions: ACTIONS }));
}

const jsonOf = (text) => {
  try { return JSON.parse(/\{[\s\S]*\}/.exec(text)[0]); }
  catch { return null; }
};

/** A reply with no clear verdict is a refusal. */
export const judgePort = (ctx) => async ({ idea, rubric }) => {
  const r = await seat(ctx, 'logo-symbol-idea', 'creative-director', {
    model: loopConfig().models.review, step: 'review', system: rubric,
    task: `The symbol idea:\n${JSON.stringify(idea)}\n\nReply with JSON `
      + 'only: {"verdict":"approve"|"reject","reasons":["..."]}' });
  const got = jsonOf(r.text);
  return got?.verdict === 'approve' || got?.verdict === 'reject' ? got
    : { verdict: 'reject', reasons: ['the judge gave no clear verdict'] };
};

/** The letters seen in a picture; an unclear reply is an error. */
export const readPort = (ctx) => async (png) => {
  const r = await seat(ctx, 'logo-symbol-read', 'quality-reviewer', {
    model: READER, step: 'read', system: 'You report what is written in a '
      + 'picture, and nothing else.',
    task: 'Is any letter, digit or word of any script to be read in this '
      + 'mark? Reply with JSON only: {"letters":"<what is read, or empty>"}',
    files: [{ name: 'symbol.png', type: 'image/png', bytes: png }] });
  const got = jsonOf(r.text);
  if (typeof got?.letters !== 'string') {
    throw new Error('the letter reader gave no clear answer');
  }
  return got.letters;
};

const SIDE = 900;
/** The drawn word on white, for the judge to see. */
async function seen(svg) {
  const req = createRequire(new URL('../../packages/vectorise/package.json',
    import.meta.url));
  const { createCanvas, Path2D } = req('@napi-rs/canvas');
  const { pathOf } = await import(src('vector-kit/src/paper.ts'));
  const d = /\sd="([^"]*)"/.exec(svg)[1];
  const b = pathOf(d).bounds;
  const k = (SIDE - 80) / b.width;
  const c = createCanvas(SIDE, Math.ceil(b.height * k) + 80);
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, c.width, c.height);
  x.setTransform(k, 0, 0, k, 40 - b.x * k, 40 - b.y * k);
  x.fillStyle = '#111111';
  x.fill(new Path2D(d));
  return c.toBuffer('image/png');
}

/** The names of one route drawn: the draft seat picks the change, code
 * makes it, the review seat judges the drawing (5bd). */
export const letterPort = (ctx) => async ({ name, face, about }) => {
  const { draft, review } = loopConfig().models;
  const system = 'You are a senior lettering designer. Reply with JSON '
    + 'only.';
  return letterName({ name, face, about,
    ask: async (task) => (await seat(ctx, 'logo-lettering-pick',
      'graphic-designer', { model: draft, step: 'draft', system, task })).text,
    judge: async ({ svg, change }) => {
      const r = await seat(ctx, 'logo-lettering', 'creative-director', {
        model: review, step: 'review', system,
        task: `The name "${name}" drawn as lettering with one change: `
          + `${change.what}. Does it read at once, look drawn with care and `
          + 'belong to the name? Reply with JSON only: {"verdict":'
          + '"approve"|"reject","reasons":["..."]}',
        files: [{ name: 'lettering.png', type: 'image/png',
          bytes: await seen(svg) }] });
      const got = jsonOf(r.text);
      return { ok: got?.verdict === 'approve',
        reasons: got?.reasons ?? ['the judge gave no clear verdict'] };
    } });
};

async function falRun({ job, dir, maxUsd, op, planId, files }) {
  const { writeCap, gatedHttp } = await import('./usage.mjs');
  writeCap(dir, maxUsd);
  const m = await import(src('media-gen/src/index.ts'));
  const c = { client: 'agency', key: 'x', http: gatedHttp,
    timeoutMs: 600_000, filmDelivery: 'inline', ceilings: {},
    checklist: files, jobs: paidJobsDir(), references: [], planId,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)) };
  const got = await metered(job, 'logo-symbol-picture', 'media-generation',
    () => m.runFalOp(c, op));
  if (got.ok === false) throw new Error(got.message);
  if (!got.files?.[0]) throw new Error('no picture came back');
  keptThenLetGo(dir, got);
  return { bytes: Buffer.from(got.files[0]), costUsd: got.cost / 1e6 };
}

/** One picture of a built request. Each candidate has its own seed, so
 * three asks of one request are three pictures. */
export function picturePort({ job, dir, maxUsd, d = {} }) {
  let n = 0;
  return async (request) => {
    n += 1;
    const { guidelinesOf } = await import('./plan-guidelines.mjs');
    const cfg = d.premake ?? config();
    const files = guidelinesOf(cfg).files;
    const refused = premake({ kind: 'pictures', madeBy: 'gateway',
      inputs: [], prompt: request.body.prompt, checklist: files },
    { config: cfg });
    if (refused.length) {
      throw new Error(`picture making is refused (${refused[0].rule}): `
        + refused[0].why);
    }
    const m = await import(src('media-gen/src/index.ts'));
    const { motionNoteCheck } = await import(src(
      'host-prod/src/note-source.ts'));
    const check = await motionNoteCheck()('agency');
    if (!check) throw new Error('the reference notes are not on disk');
    const op = m.planFalEndpoint(request.endpoint, { ...request.body,
      seed: n, output_format: 'png' }, { check, uploads: [] });
    if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
    const planId = sha(`${request.id}:${n}`).slice(0, 32);
    const got = await (d.run ?? falRun)({ job, dir, maxUsd, op, planId,
      files });
    fs.mkdirSync(path.join(dir, 'symbols'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'symbols', `${planId}.png`), got.bytes);
    return got;
  };
}

/** The ports a paid logo order runs the symbol road with. */
export function symbolPorts({ job, dir, maxUsd = 2, model = 'nano_banana_3',
  rivals = [], d = {} }) {
  return { model, maxUsd, rivals, judge: judgePort({ job, d }),
    read: readPort({ job, d }), letter: letterPort({ job, d }),
    picture: picturePort({ job, dir, maxUsd, d }) };
}
