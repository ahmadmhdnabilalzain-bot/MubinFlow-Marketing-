// One Claude writer call of a website document (W-SITE-DOCS): through
// the one generation loop, metered under the order's job number and
// spend rule, its answer kept on disk so that a restart pays nothing
// twice. Faults are told all at once and repaired by field only.
import { keptJson, keptPaid } from './needed-file.mjs';
import { marked } from './site-arabic-fields.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { writeAtomic } from './atomic-write.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { generateWith } from './gen-loop-ports.mjs';
import { jsonOf, madeJson } from './gen-loop-record.mjs';
import { sharedStable, sharedTask } from './site-shared.mjs';
import { keepable } from './talks.mjs';
import { withStable } from './stable-mark.mjs';
import { withUsage } from './usage.mjs';

// what these calls make or judge, for the guides (4zn)
const ACTIONS = ['web-copy', 'headline-hook', 'page-layout'];

export const REPAIRS = 2;

export const keyOf = (s) => crypto.createHash('sha256').update(s)
  .digest('hex').slice(0, 16);

/** The default call: one seat through the loop and the usage gateway. */
async function live(ctx, spec, held) {
  const { step, role, system, message: task, shared: queries } = spec;
  const same = queries ? sharedStable(ctx, spec) : [];
  const meter = (fn, as) => withUsage({ job: ctx.jobNumber, step: as,
    role, service: 'website', root: ctx.jobsRoot,
    spend: ctx.order.spend }, fn);
  const paid = ctx.ask ?? claudeAsk;
  // the draft is kept until the loop answers, so that a review which
  // fails never buys the same draft again
  const ask = async (c) => {
    if (c.step !== 'draft') return paid(c);
    const had = keptPaid(held, 'kept draft', { dir: ctx.cacheDir });
    if (had !== null) {
      return { text: had.toString('utf8'), costUsd: 0, model: c.model };
    }
    const said = await paid(c);
    fs.mkdirSync(path.dirname(held), { recursive: true });
    if (said.text) writeAtomic(held, said.text);
    return said;
  };
  const r = await generateWith({ actions: ACTIONS,
    id: `${ctx.jobNumber}:${step}`,
    kind: 'text', service: 'website', madeBy: 'gateway', task },
  (q) => meter(() => ask({ ...q, queries,
    system: withStable(`${system}\n\n${q.system}`, same) }),
  `${step}-${q.step}`), { config: ctx.loop,
    folder: { job: ctx.jobNumber, root: ctx.jobsRoot } });
  fs.rmSync(held, { force: true });
  return r.content ?? r.draft;
}

/** A JSON answer, from the cache when this exact call was made.
 * `ctx.seat` (a test's stand-in) replaces the paid call. */
export async function seatJson(ctx, spec, used = []) {
  const at = (facts) => path.join(ctx.cacheDir, `${spec.step}-${keyOf(
    `${spec.system}\n${spec.task}\n${
      JSON.stringify(facts ?? null)}`)}.json`);
  const file = at(spec.facts);
  used.push(file);
  const read = () => keptJson(file, 'kept seat answer',
    { dir: ctx.cacheDir });
  let had = read();
  if (had === null && spec.was && fs.existsSync(at(spec.was))) {
    fs.copyFileSync(at(spec.was), file);
    had = read();
  }
  if (had !== null) return had;
  // the key leaves the context out: it grows as documents are filed
  const sent = { ...spec, message: sharedTask(ctx, spec) };
  const held = file.replace(/json$/, 'draft');
  const text = await (ctx.seat ?? ((s) => live(ctx, s, held)))(sent);
  // a talk step judges; every other step makes
  const reader = /^talk-/.test(spec.step) ? jsonOf : madeJson;
  const out = reader(text, `the answer of ${spec.step}`);
  fs.mkdirSync(ctx.cacheDir, { recursive: true });
  if (keepable(`${spec.system}\n${spec.task}`, out)) {
    writeAtomic(file, `${JSON.stringify(out, null, 2)}\n`);
  }
  return out;
}

/** The faults an earlier run gave up on, told with the task again. */
const faultsFile = (ctx, spec) => path.join(ctx.cacheDir,
  `${spec.step}-faults-${keyOf(`${spec.system}\n${spec.task}`)}.txt`);

const lines = (faults) => faults
  .map((b) => `- ${b.field}: ${b.fault}`).join('\n');

const repairSpec = (spec, out, bad, n) => ({ ...spec,
  step: `${spec.step}-repair-${n}`,
  task: `${spec.task}\n\nYour answer:\n${JSON.stringify(out)}\n\n`
    + `Faults, all of them:\n${lines(bad)}\nAnswer one JSON object `
    + `holding ONLY these fields, repaired: ${
      [...new Set(bad.map((b) => b.field))].join(', ')}.` });

/** A repaired field is taken only in the shape it had: a text answered
 * with an object is no repair. */
const sameKind = (was, now) => now !== undefined && (was === undefined
  || (typeof was === typeof now && Array.isArray(was) === Array.isArray(now)));

/** A fault that names no key of the answer would throw a good repair
 * away unread: that is a fault of the check, told at once. */
function named(spec, out, bad, patch) {
  const lost = bad.map((b) => b.field).find((k) => !(k in out)
    && patch[k] && typeof patch[k] === 'object'
    && Object.keys(patch[k]).some((x) => x in out));
  if (lost) throw new Error(`${spec.step}: the check names "${lost}", which `
    + 'is no key of the answer');
}

/** Asks, then repairs only the faulted fields, at most REPAIRS times.
 * `check(answer)` returns [{ field, fault }]. An answer still wrong is
 * never reused: its files are set aside to be read (.refused), and a
 * restart asks again. */
export async function seatRepaired(ctx, spec, check) {
  const note = faultsFile(ctx, spec);
  const asked = fs.existsSync(note) ? { ...spec,
    task: `${spec.task}\n\nAn earlier answer was refused for:\n${
      fs.readFileSync(note, 'utf8')}` } : spec;
  const used = [];
  let out = marked(await seatJson(ctx, asked, used));
  for (let n = 1; n <= REPAIRS; n += 1) {
    const bad = check(out);
    if (bad.length === 0) return out;
    const patch = marked(await seatJson(ctx,
      repairSpec(asked, out, bad, n), used));
    named(spec, out, bad, patch);
    out = { ...out, ...Object.fromEntries(bad.map((b) => b.field)
      .filter((k) => sameKind(out[k], patch[k])).map((k) => [k, patch[k]])) };
  }
  const left = check(out);
  if (left.length === 0) return out;
  for (const file of used.filter((x) => fs.existsSync(x))) {
    fs.renameSync(file, `${file}.refused`);
  }
  writeAtomic(note, `${lines(left)}\n`);
  throw new Error(`${spec.step}: still wrong after ${REPAIRS} repairs: ${
    left.map((b) => `${b.field}: ${b.fault}`).join('; ')}`);
}
