// What the paid door keeps (LEDGER 4ty, credits are not spent twice): the
// answer to a request, by the request as it is sent, under the call's own
// name in the order. It is kept only once the caller that wrapped its step
// in `kept` has accepted it; no wrap, or no order folder, simply pays.
import { AsyncLocalStorage } from 'node:async_hooks';
import fs from 'node:fs';
import path from 'node:path';
import { printOf } from './ask-print.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { jobDir, usageContext } from './usage.mjs';

const step = new AsyncLocalStorage();

/** Runs a step and its own check: what it bought is kept when it returns,
 * dropped when it throws. Inside another `kept`, the outer one decides. */
export async function kept(fn) {
  if (step.getStore()) return fn();
  const s = { seen: new Map(), due: [] };
  const out = await step.run(s, fn);
  for (const [file, answer] of s.due) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeAtomic(file, JSON.stringify(answer));
  }
  return out;
}

/** The last answer bought was refused by its reader: never kept. */
export function refused() {
  const s = step.getStore();
  if (s?.last) s.due = s.due.filter(([file]) => file !== s.last);
}

const folderOf = (c) => c.dir
  ?? (c.root && c.job ? jobDir(c.root, c.job) : null);

/** The door's call: `request` is all that is sent; `pay()` sends it. */
export async function answered(request, pay) {
  const s = step.getStore();
  const c = usageContext();
  const dir = s && folderOf(c);
  if (!dir) return pay();
  const print = printOf(request, { job: c.job, step: c.step, role: c.role,
    order: c.order });
  // the same words asked again in one step are another call
  const n = (s.seen.get(print) ?? 0) + 1;
  s.seen.set(print, n);
  const file = path.join(dir, 'answers', `${print}-${n}.json`);
  s.last = file;
  if (fs.existsSync(file)) {
    return { ...JSON.parse(fs.readFileSync(file, 'utf8')),
      total_cost_usd: 0, usage: {} };
  }
  const got = await pay();
  if (!got.is_error && String(got.result ?? '').trim()) {
    s.due.push([file, got]);
  }
  return got;
}
