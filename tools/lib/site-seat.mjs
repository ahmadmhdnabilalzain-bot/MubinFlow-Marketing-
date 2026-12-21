// One Claude writer call of a website document (W-SITE-DOCS): through
// the one generation loop, metered under the order's job number and
// spend rule, its answer kept on disk so that a restart pays nothing
// twice. Faults are told all at once and repaired by field only.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { writeAtomic } from './atomic-write.mjs';
import { claudeAsk } from './claude-ask.mjs';
import { generateWith } from './gen-loop-ports.mjs';
import { jsonOf } from './gen-loop-record.mjs';
import { withUsage } from './usage.mjs';

export const REPAIRS = 2;

export const keyOf = (s) => crypto.createHash('sha256').update(s)
  .digest('hex').slice(0, 16);

/** The default call: one seat through the loop and the usage gateway. */
async function live(ctx, { step, role, system, task }) {
  const meter = (fn, as) => withUsage({ job: ctx.jobNumber, step: as,
    role, service: 'website', root: ctx.jobsRoot,
    spend: ctx.order.spend }, fn);
  const ask = ctx.ask ?? claudeAsk;
  const r = await generateWith({ id: `${ctx.jobNumber}:${step}`,
    kind: 'text', service: 'website', madeBy: 'gateway', task },
  (q) => meter(() => ask({ ...q, system: `${system}\n\n${q.system}` }),
    `${step}-${q.step}`), { config: ctx.loop });
  return r.content ?? r.draft;
}

/** A JSON answer, from the cache when this exact call was made.
 * `ctx.seat` (a test's stand-in) replaces the paid call. */
export async function seatJson(ctx, spec) {
  const file = path.join(ctx.cacheDir, `${spec.step}-${keyOf(
    `${spec.system}\n${spec.task}`)}.json`);
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const text = await (ctx.seat ?? ((s) => live(ctx, s)))(spec);
  const out = jsonOf(text, `the answer of ${spec.step}`);
  fs.mkdirSync(ctx.cacheDir, { recursive: true });
  writeAtomic(file, `${JSON.stringify(out, null, 2)}\n`);
  return out;
}

/** Asks, then repairs only the faulted fields, at most REPAIRS times.
 * `check(answer)` returns [{ field, fault }]. */
export async function seatRepaired(ctx, spec, check) {
  let out = await seatJson(ctx, spec);
  for (let n = 1; n <= REPAIRS; n += 1) {
    const bad = check(out);
    if (bad.length === 0) return out;
    const names = [...new Set(bad.map((b) => b.field))];
    const patch = await seatJson(ctx, { ...spec,
      step: `${spec.step}-repair-${n}`,
      task: `${spec.task}\n\nYour answer:\n${JSON.stringify(out)}\n\n`
        + `Faults, all of them:\n${bad.map((b) => `- ${b.field}: ${
          b.fault}`).join('\n')}\nAnswer one JSON object holding ONLY `
        + `these fields, repaired: ${names.join(', ')}.` });
    out = { ...out, ...Object.fromEntries(names
      .filter((k) => k in patch).map((k) => [k, patch[k]])) };
  }
  const left = check(out);
  if (left.length === 0) return out;
  throw new Error(`${spec.step}: still wrong after ${REPAIRS} repairs: ${
    left.map((b) => `${b.field}: ${b.fault}`).join('; ')}`);
}
