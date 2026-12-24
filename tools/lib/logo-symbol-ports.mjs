// The paid ports of the symbol road, through the doors the picture
// orders use: the fal picture by the typed plan of packages/media-gen,
// the judge and the letter reader as metered Claude seats. What is made
// (the picture's prompt, the lettering's change) is made by generate()
// (4ty). Every call is under the order's job and its usage gateway.
// While judging or picture making is held the port refuses: nothing
// answers in its place. `d` replaces the network seams (tests).
import './logo-tsx.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { loopConfig } from './gen-loop-config.mjs';
import { orderAsk } from './order-context.mjs';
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

/** One metered seat call; `d.ask` stands in for the network. The order's
 * context goes first, except to the letter reader, which reads blind. */
async function seat({ job, orderFile, d }, step, role, call) {
  if (d.ask) return d.ask(call);
  if (!judgingOpenHere()) throw new Error(HELD);
  const { claudeAsk } = await import('./claude-ask.mjs');
  const ask = call.step === 'read' ? claudeAsk
    : orderAsk(claudeAsk, orderFile);
  return metered(job, step, role, () => ask({ ...call, actions: ACTIONS }));
}

/** A maker's job through the five-step loop: its calls are the seat's
 * calls, named by step. A held review is no result (4ts). */
async function made(ctx, spec, step, role, ports = {}) {
  const { generateWith } = await import('./gen-loop-ports.mjs');
  const r = await generateWith({ actions: ACTIONS,
    service: 'logo-and-identity', ...spec },
  (c) => seat(ctx, `${step}-${c.step}`, role, c),
  { config: ctx.d.loop, ...ports });
  if (r.held) throw new Error('review held (4ts): nothing is final');
  return r;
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
  const { review } = loopConfig().models;
  const system = 'You are a senior lettering designer. Reply with JSON '
    + 'only.';
  let n = 0;
  return letterName({ name, face, about,
    ask: async (task) => (await made(ctx, { kind: 'logo', task,
      id: `${ctx.job}:lettering:${face}:${n += 1}` }, 'logo-lettering-pick',
    'graphic-designer')).content,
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

/** One candidate: the loop writes the prompt from the built request,
 * the render port is the fal call. One seed a candidate, so a prompt
 * the review leaves as it was is not paid for twice. */
export function picturePort({ job, dir, maxUsd, model, d = {} }) {
  let n = 0;
  return async (request) => {
    n += 1;
    const seed = n;
    const { guidelinesOf } = await import('./plan-guidelines.mjs');
    const cfg = d.premake ?? config();
    const files = guidelinesOf(cfg).files;
    const gate = (prompt) => {
      const no = premake({ kind: 'pictures', madeBy: 'gateway',
        inputs: [], prompt, checklist: files }, { config: cfg });
      if (no.length) {
        throw new Error(`picture making is refused (${no[0].rule}): `
          + no[0].why);
      }
    };
    gate(request.body.prompt);
    const m = await import(src('media-gen/src/index.ts'));
    const { motionNoteCheck } = await import(src(
      'host-prod/src/note-source.ts'));
    const check = await motionNoteCheck()('agency');
    if (!check) throw new Error('the reference notes are not on disk');
    const drawn = new Map();
    let costUsd = 0;
    const render = async ({ plan }) => {
      if (!drawn.has(plan)) {
        gate(plan);
        const op = m.planFalEndpoint(request.endpoint, { ...request.body,
          prompt: plan, seed, output_format: 'png' },
        { check, uploads: [] });
        if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
        const planId = sha(`${request.id}:${seed}:${plan}`).slice(0, 32);
        const got = await (d.run ?? falRun)({ job, dir, maxUsd, op, planId,
          files });
        costUsd += got.costUsd;
        fs.mkdirSync(path.join(dir, 'symbols'), { recursive: true });
        fs.writeFileSync(path.join(dir, 'symbols', `${planId}.png`),
          got.bytes);
        drawn.set(plan, got.bytes);
      }
      const bytes = drawn.get(plan);
      return { content: bytes, files: [{ name: 'symbol.png', bytes }],
        note: 'the picture', model, route: 'fal' };
    };
    const r = await made({ job, d }, { kind: 'picture', madeBy: 'gateway',
      id: `${job}:logo-symbol:${seed}`, premakeConfig: d.premake, model,
      task: request.body.prompt }, 'logo-symbol-prompt', 'media-generation',
    { render });
    return { bytes: r.content, costUsd };
  };
}

/** The ports a paid logo order runs the symbol road with. */
export function symbolPorts({ job, dir, maxUsd = 2, model = 'nano_banana_3',
  rivals = [], orderFile, d = {} }) {
  const ctx = { job, orderFile, d };
  return { model, maxUsd, rivals, judge: judgePort(ctx),
    read: readPort(ctx), letter: letterPort(ctx),
    picture: picturePort({ job, dir, maxUsd, model, d }) };
}
