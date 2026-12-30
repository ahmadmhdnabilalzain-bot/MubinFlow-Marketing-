// One seat call of the app-look order: the same model door, generation
// loop and usage meter as the website order. A call names no action of
// its own, so the door gives it its step's row (org/action-steps.json).
// Answers are kept on disk by what was asked: nothing is paid twice.
import { EYE_QUESTION } from '../eye-question.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from '../atomic-write.mjs';
import { keepable } from '../talks.mjs';
import { claudeAsk } from '../claude-ask.mjs';
import { generateWith } from '../gen-loop-ports.mjs';
import { loopConfig } from '../gen-loop-config.mjs';
import { madeJson } from '../gen-loop-record.mjs';
import { withUsage } from '../usage.mjs';
import { withOrderFile } from '../sector-bar-door.mjs';
import { dirOf, sha } from './order.mjs';

export const MAKER = 'graphic-designer';
export const DIRECTOR = 'creative-director';

/** ctx of a run: `ask` is claudeAsk, or a scripted stand-in. */
export function contextOf(file, order, { ask = claudeAsk, log } = {}) {
  // a scripted seat's answers and records are marked: never taken as real
  const scripted = ask !== claudeAsk;
  return { file, order, ask, scripted, loop: loopConfig(),
    log: log ?? (() => {}),
    jobsRoot: dirOf(file), spent: { usd: 0, calls: 0 },
    cacheDir: path.join(dirOf(file), 'private', 'answers') };
}

const meter = (ctx, step, role, fn) => withUsage({ job: ctx.order.job,
  step, role, service: 'website', root: ctx.jobsRoot }, fn);

const keyOf = (ctx, spec) => sha(JSON.stringify([
  ...(ctx.scripted ? ['scripted'] : []), spec.role,
  spec.system,
  spec.task, (spec.files ?? []).map((f) => sha(f.bytes))])).slice(0, 16);

/** Through the loop: a making call. */
async function make(ctx, spec, held) {
  const count = async (c) => {
    const r = await ctx.ask({ ...c, files: spec.files ?? [] });
    ctx.spent.usd += r.costUsd ?? 0;
    ctx.spent.calls += 1;
    return r;
  };
  // the files and the answer last refused are part of what is made
  const no = `${held}.refused`;
  const r = await generateWith({ id: `${ctx.order.job}:${spec.step}`,
    kind: 'website', service: 'website', madeBy: 'gateway', task: spec.task,
    files: spec.files ?? [],
    ...(fs.existsSync(no) && { of: sha(fs.readFileSync(no)) }) },
  (q) => meter(ctx, `${spec.step}-${q.step}`, spec.role, () => count({ ...q,
    system: `${spec.system}\n\n${q.system}` })), { config: ctx.loop,
    folder: { job: ctx.order.job, root: ctx.jobsRoot } });
  return r.content ?? r.draft;
}

/** A judging call: one look by the reviewing model, no loop of its own. */
async function judge(ctx, spec) {
  const r = await meter(ctx, spec.step, spec.role, () => ctx.ask({
    channel: 'app-look', model: ctx.loop.models.review, system: spec.system,
    task: `${EYE_QUESTION}\n\n${spec.task}`,
    files: spec.files ?? [], step: 'review' }));
  ctx.spent.usd += r.costUsd ?? 0;
  ctx.spent.calls += 1;
  return r.text;
}

/** spec: { step, role, system, task, files, judging, check }. The text.
 * An answer `check` refuses is set aside, so a restart asks again. */
export async function askSeat(ctx, spec) {
  const held = path.join(ctx.cacheDir, `${spec.step}-${keyOf(ctx, spec)}.txt`);
  if (fs.existsSync(held)) return fs.readFileSync(held, 'utf8');
  ctx.log(`call ${spec.step} (${spec.role})`);
  const text = await withOrderFile(ctx.file, () => (spec.judging ? judge
    : make)(ctx, spec, held));
  fs.mkdirSync(ctx.cacheDir, { recursive: true });
  try { spec.check?.(text); } catch (e) {
    writeAtomic(`${held}.refused`, text);
    throw e;
  }
  if (keepable(spec.task, text)) writeAtomic(held, text);
  return text;
}

/** A JSON answer; `shape(value)` may refuse it. */
export async function askJson(ctx, spec, shape) {
  const read = (text) => {
    const v = madeJson(text, `the answer of ${spec.step}`);
    shape?.(v);
    return v;
  };
  return read(await askSeat(ctx, { ...spec, check: read }));
}

/** Sets a step's kept answers aside, so a restart asks again after its
 * repairs ran out. */
export function forget(ctx, step) {
  if (!fs.existsSync(ctx.cacheDir)) return;
  for (const f of fs.readdirSync(ctx.cacheDir)) {
    if (f.startsWith(`${step}-`) && f.endsWith('.txt')) {
      const at = path.join(ctx.cacheDir, f);
      fs.renameSync(at, `${at}.refused`);
    }
  }
}

/** The body of a fenced answer, or the answer as it is. */
export const unfence = (text) => (/```[a-z]*\n([\s\S]*?)\n```/.exec(text)?.[1]
  ?? text).trim();
