// The paid ports of the symbol road, through the doors the picture
// orders use: the fal picture by the typed plan of packages/media-gen,
// the judge and the letter reader as metered Claude seats. What is made
// (the picture's prompt, the lettering's change) is made by generate()
// (4ty). Every call is under the order's job and its usage gateway.
// While judging or picture making is held the port refuses: nothing
// answers in its place. `d` replaces the network seams (tests).
import { aloneOf, askedWhole } from './strict-answer.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { refileRecord } from './prompt-record.mjs';
import { atPiece } from './paid-place.mjs';
import './logo-tsx.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { loopConfig } from './gen-loop-config.mjs';
import { orderAsk } from './order-context.mjs';
import { judgingOpenHere } from './judging-hold.mjs';
import { paidJobsDir } from './paid-jobs.mjs';
import { config, premake } from './pre-make.mjs';
import { READER } from './people-read.mjs';
import { sha } from './logo-symbol.mjs';
import { roundMeter, ROUNDS } from './logo-rounds.mjs';
import { letterName } from './lettering-pick.mjs';
import { atHome } from './talk-home.mjs';
import { talksAt, upSeats } from './judge-talk.mjs';
import { orderRows } from './held-rows.mjs';
import { keepJson, readKept } from './talks.mjs';

const ACTIONS = ['logo-mark'];
const src = (p) => new URL(`../../packages/${p}`, import.meta.url).href;
const HELD = 'judging is held (4ts): no seat answers';

/** The call under the job's meter. */
async function metered({ job, dir }, step, role, fn, more = {}) {
  const { withUsage } = await import('./usage.mjs');
  return withUsage({ actions: ACTIONS, job, dir, root: dir, step, role,
    service: 'logo-and-identity', ...more }, fn);
}

/** One metered seat call; `d.ask` stands in for the network. The order's
 * context goes first, except to the letter reader, which reads blind. */
async function seat({ job, orderFile, d, dir }, step, role, call) {
  if (!d.ask && !judgingOpenHere()) throw new Error(HELD);
  // every port of an order carries its folder (symbolPorts)
  if (dir) roundMeter(dir)('calls');
  const told = (net) => (call.step === 'read' ? net
    : orderAsk(net, orderFile));
  if (d.ask) return told(d.ask)(call);
  const { claudeAsk } = await import('./claude-ask.mjs');
  const ask = told(claudeAsk);
  return metered({ job, dir }, step, role, () => ask({ ...call,
    actions: ACTIONS }));
}

/** A maker's job through the five-step loop: its calls are the seat's
 * calls, named by step. A held review is no result (4ts). */
async function made(ctx, spec, step, role, ports = {}) {
  const { generateWith } = await import('./gen-loop-ports.mjs');
  const r = await generateWith({ actions: ACTIONS,
    service: 'logo-and-identity', ...spec },
  (c) => seat(ctx, `${step}-${c.step}`, role, c),
  { config: ctx.d.loop, folder: ctx.dir && { dir: ctx.dir }, ...ports });
  if (r.held) throw new Error('review held (4ts): nothing is final');
  return r;
}

/** The judge's answer, where it gave one. */
export const symbolSaid = (text) => aloneOf(text);

const VERDICT = (o) => (['approve', 'reject'].includes(o.verdict) ? o
  : undefined);

/** Only a whole verdict is one; else asked again, never a refusal. */
export const judgePort = (ctx) => async ({ idea, rubric }) => {
  const task = `The symbol idea:\n${JSON.stringify(idea)}\n\nReply with `
    + 'JSON only: {"verdict":"approve"|"reject","reasons":["..."]}';
  return (await askedWhole((why) => seat(ctx, 'logo-symbol-idea',
    'creative-director', { model: loopConfig().models.review,
      step: 'review', system: rubric, task: `${task}${why}` }),
  VERDICT)).got;
};

/** The letters seen in a picture; an unclear reply is an error. */
export const readPort = (ctx) => async (png) => {
  const r = await seat(ctx, 'logo-symbol-read', 'quality-reviewer', {
    model: READER, step: 'read', system: 'You report what is written in a '
      + 'picture, and nothing else.',
    task: 'Is any letter, digit or word of any script to be read in this '
      + 'mark? Reply with JSON only: {"letters":"<what is read, or empty>"}',
    files: [{ name: 'symbol.png', type: 'image/png', bytes: png }] });
  const got = symbolSaid(r.text);
  if (typeof got?.letters !== 'string') {
    throw new Error('the letter reader gave no clear answer');
  }
  return got.letters;
};

const SIDE = 900;
/** The drawn word on white, the symbol at its left when there is one,
 * for the seats to see them as one drawing. */
async function seen(svg, symbol) {
  const req = createRequire(new URL('../../packages/vectorise/package.json',
    import.meta.url));
  const { createCanvas, Path2D } = req('@napi-rs/canvas');
  const { pathOf } = await import(src('vector-kit/src/paper.ts'));
  const word = svg ? /\sd="([^"]*)"/.exec(svg)[1] : null;
  const parts = [];
  const w = word ? pathOf(word).bounds : null;
  if (symbol) {
    const mark = pathOf(symbol);
    if (w) {
      mark.scale(w.height * 1.4 / mark.bounds.height);
      mark.position.x = w.left - mark.bounds.width / 2 - w.height * 0.4;
      mark.position.y = w.center.y;
    }
    parts.push({ d: mark.pathData, b: mark.bounds });
  }
  if (word) parts.push({ d: word, b: w });
  const x0 = Math.min(...parts.map((p) => p.b.left));
  const y0 = Math.min(...parts.map((p) => p.b.top));
  const wide = Math.max(...parts.map((p) => p.b.right)) - x0;
  const high = Math.max(...parts.map((p) => p.b.bottom)) - y0;
  const k = (SIDE - 80) / Math.max(wide, high);
  const c = createCanvas(Math.ceil(wide * k) + 80, Math.ceil(high * k) + 80);
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff';
  x.fillRect(0, 0, c.width, c.height);
  x.setTransform(k, 0, 0, k, 40 - x0 * k, 40 - y0 * k);
  x.fillStyle = '#111111';
  for (const p of parts) x.fill(new Path2D(p.d));
  return c.toBuffer('image/png');
}

const pictured = async (name, svg, symbol) => ({ name, type: 'image/png',
  bytes: await seen(svg, symbol) });

/** Where the order keeps each name's drawing and its held rows. */
export function letteringFiles({ dir, orderFile }) {
  if (!dir) return {};
  const folder = path.join(dir, 'order-file');
  const file = path.join(folder, 'lettering-drawings.json');
  // the signed brief and the client's own words
  const signed = readKept(path.join(dir, 'docs', 'client-brief.json'), {});
  const intake = orderFile && readKept(orderFile, {}).intake?.file;
  const words = intake ? readKept(intake, {}).brief : undefined;
  const brief = crypto.createHash('sha256')
    .update(JSON.stringify([signed.body ?? null, words ?? null]))
    .digest('hex');
  return { made: { brief,
    get: (key) => readKept(file, {})[key],
    put: (key, drawn) => keepJson(file, { ...readKept(file, {}),
      [key]: drawn }),
  }, dir: folder };
}

/** The names of one route drawn: the draft seat picks the change, code
 * makes it, the review seat judges the drawing (5bd). */
export const letterPort = (ctx) => async (
  { name, face, about, symbol }) => {
  const { review } = loopConfig().models;
  const system = 'You are a senior lettering designer. Reply with JSON '
    + 'only.';
  let n = 0;
  const files = symbol
    ? [await pictured('symbol.png', null, symbol)] : [];
  // the talk is kept in the order's folder, so a stopped run goes on
  const at = ctx.dir
    && path.join(ctx.dir, 'order-file', 'lettering-talks.json');
  const kept = at ? talksAt(at) : {};
  if (at) atHome(kept.talks, { file: at, job: ctx.order });
  const up = upSeats(async (agent, c) => (await seat(ctx,
    'logo-lettering-talk', agent, { ...c, step: 'review' })).text);
  return letterName({ name, face, about, symbol, ...kept, up,
    job: ctx.job, ...letteringFiles(ctx),
    ask: async (task) => (await made(ctx, { kind: 'logo', task, files,
      id: `${ctx.job}:lettering:${face}:${n += 1}` }, 'logo-lettering-pick',
    'graphic-designer')).content,
    judge: async ({ svg, change, symbol: beside }) => {
      const task = `The name "${name}" drawn as lettering with one change: `
        + `${change.what}. ${beside ? 'The symbol stands beside it: judge '
          + 'the two as one drawing. ' : ''}Does it read at once, look `
        + 'drawn with care and belong to the name? Reply with JSON only: '
        + '{"verdict":"approve"|"reject","reasons":["..."]}. reasons: why, '
        + 'in your own words, on either verdict.';
      const drawn = await pictured('lettering.png', svg, beside);
      // unread is neither: the talk then holds on its row, as for silence
      return askedWhole((why) => seat(ctx, 'logo-lettering',
        'creative-director', { model: review, step: 'review', system,
          task: `${task}${why}`, files: [drawn] }), VERDICT, 2)
        .then(({ reply, got }) => ({ ok: got.verdict === 'approve',
          reasons: got.reasons ?? [], said: reply.text.trim() }))
        .catch((e) => {
          if (!e.unusable) throw e;
          return { unread: true };
        });
    } });
};

/** `call`: the loop's answered call that wrote the prompt, which the
 * render names to the gate (4tz). */
async function falRun({ job, dir, maxUsd, op, planId, files, call }) {
  const { writeCap, gatedHttp } = await import('./usage.mjs');
  writeCap(dir, maxUsd);
  const m = await import(src('media-gen/src/index.ts'));
  const c = { client: 'agency', key: 'x', http: gatedHttp,
    timeoutMs: 600_000, filmDelivery: 'inline', ceilings: {},
    checklist: files, jobs: paidJobsDir(), references: [],
    planId: call ?? planId,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)) };
  const got = await metered({ job, dir }, 'logo-symbol-picture',
    'generation-specialist', () => m.runFalOp(c, op),
    { planId: call, checklist: files });
  if (got.ok === false) {
    throw Object.assign(new Error(got.message), { state: got.state });
  }
  if (!got.files?.[0]) throw new Error('no picture came back');
  // the job is let go by whoever files the piece (gen-loop-make.mjs)
  return { bytes: Buffer.from(got.files[0]), costUsd: got.cost / 1e6,
    paidRecords: got.record ? [got.record] : [] };
}

/** A send of this order with no answer ends the set being made: no
 * symbol is chosen without the picture that was paid for. */
function noneLost(dir, job) {
  const row = dir && orderRows(path.join(dir, 'order.json'), job)
    .find((r) => r.lost);
  if (row) throw new Error(row.why);
}

/** One candidate: the loop writes the prompt from the built request,
 * the render port is the fal call. One seed a candidate, so a prompt
 * the review leaves as it was is not paid for twice. */
export function picturePort({ job, dir, maxUsd, model, d = {} }) {
  let n = 0;
  // the loop writes one prompt for an idea; each candidate is drawn of it
  const passed = new Map();
  const calls = new Map();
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
    // the jobs behind the drawings, let go once the loop files them
    const paidRecords = [];
    let costUsd = 0;
    // the words the loop drew, filed with its work: a rerun that takes it
    // from file still knows what the next candidate is drawn of
    let words;
    // this candidate's own name: its paid asks, on a rerun too
    const place = `logo/${job}/${request.id}/${seed}`;
    const render = async ({ plan, planId: call }) => {
      if (call) calls.set(request.id, call);
      words = plan;
      if (!drawn.has(plan)) {
        gate(plan);
        roundMeter(dir)('pictures');
        const op = m.planFalEndpoint(request.endpoint, { ...request.body,
          prompt: plan, seed, output_format: 'png' },
        { check, uploads: [] });
        if (op.ok === false) throw new Error(`plan refused: ${op.message}`);
        const planId = sha(`${request.id}:${seed}:${plan}`).slice(0, 32);
        const got = await atPiece(place, () => (d.run ?? falRun)({ job, dir,
          maxUsd, op, planId, files, call: calls.get(request.id) }));
        paidRecords.push(...got.paidRecords ?? []);
        costUsd += got.costUsd;
        fs.mkdirSync(path.join(dir, 'symbols'), { recursive: true });
        writeAtomic(path.join(dir, 'symbols', `${planId}.png`),
          got.bytes);
        drawn.set(plan, got.bytes);
      }
      const bytes = drawn.get(plan);
      return { content: bytes, files: [{ name: 'symbol.png', bytes }],
        note: 'the picture', model, route: 'fal', paidRecords };
    };
    if (passed.has(request.id)) {
      // an earlier run's words: their record is on file in the job folder
      if (dir) refileRecord(dir, passed.get(request.id));
      const again = await render({ plan: passed.get(request.id) });
      return { bytes: again.content, costUsd };
    }
    const r = await made({ job, d, dir }, { kind: 'picture',
      madeBy: 'gateway', id: `${job}:logo-symbol:${seed}`,
      // each candidate is one seed of the one reviewed prompt
      draws: ROUNDS.candidates,
      premakeConfig: d.premake, model, task: request.body.prompt },
    'logo-symbol-prompt', 'generation-specialist', { render,
      // and the plan call that wrote them, which the render names
      keep: () => ({ words, call: calls.get(request.id) }),
      restore: (x) => {
        words = x?.words;
        if (x?.call) calls.set(request.id, x.call);
      } });
    noneLost(dir, job);
    const last = [...drawn.keys()].at(-1) ?? words;
    if (last) passed.set(request.id, last);
    return { bytes: r.content, costUsd };
  };
}

/** The ports a paid logo order runs the symbol road with. */
export function symbolPorts({ job, dir, maxUsd = 2, model = 'nano_banana_3',
  rivals = [], orderFile, order = job, d = {} }) {
  const ctx = { job, orderFile, d, dir, order };
  return { model, maxUsd, rivals, judge: judgePort(ctx),
    read: readPort(ctx), letter: letterPort(ctx),
    picture: picturePort({ job, dir, maxUsd, model, d }) };
}
