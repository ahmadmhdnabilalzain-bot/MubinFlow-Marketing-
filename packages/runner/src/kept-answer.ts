// The answer of a session with no tools and no web, or whose only tool
// hands the answer in, is kept by the print of its request, in the job's
// folder (tools/lib/paid-answers.mjs): a run that died is not sold it
// again. It is kept only once its reader took it. A session with any
// other tool or the web is never given to this.
import path from "node:path";
import { printOf } from "../../../tools/lib/ask-print.mjs";
import { locked } from "../../../tools/lib/gen-loop-lock.mjs";
import { accepts, answered } from "../../../tools/lib/paid-answers.mjs";
import { jobDir, usageContext } from "../../../tools/lib/usage.mjs";

/** A job that is one client's by its own name. */
const ONE_CLIENT = /^(C-\d{4}-J\d{3}|INT-intake-.+)$/;

/** Where `request` is kept and whose it is; null where no job names a
 * folder, or nothing says which client's words these are. */
function place(request: Record<string, unknown>) {
  const c = usageContext();
  const of = request["client"] ?? c.order
    ?? (c.job && ONE_CLIENT.test(c.job) ? c.job : undefined);
  const dir = c.root && c.job ? jobDir(c.root, c.job) : null;
  if (!dir || of === undefined) return null;
  const whole = { ...request, of };
  return { whole, lock: path.join(dir, "answers",
    `${printOf(whole, c.job, c.step, c.role)}.lock`) };
}

type Asked<T> = { answer: T; accept: () => void };
/** The asks on their way in this process: a second one waits for them. */
const flying = new Map<string, Promise<Asked<unknown>>>();

/** `pay()`'s answer or the one on file for `request`, which is all that
 * is asked, the client included. `accept` files it: call it once the
 * reader has taken the answer. */
export async function askedOnce<T>(request: Record<string, unknown>,
  pay: () => Promise<T>): Promise<Asked<T>> {
  const at = place(request);
  if (!at) return { answer: await pay(), accept: () => {} };
  const had = flying.get(at.lock);
  if (had) return had as Promise<Asked<T>>;
  const run = (async () => {
    const { got, accept, returned } = await answered(at.whole,
      async () => ({ is_error: false, value: await pay(),
        result: "answer", total_cost_usd: 0, usage: {} }), () => true);
    returned();
    return { answer: (got as { value: T }).value, accept };
  })();
  flying.set(at.lock, run);
  try { return await run; } finally { flying.delete(at.lock); }
}

/** The same, where `read` says at once whether the reader takes it; two
 * workers at once, in this process or another, pay once. */
export async function keptAnswer<T>(request: Record<string, unknown>,
  pay: () => Promise<T>, read: (answer: T) => boolean): Promise<T> {
  const whole = async () => {
    const { answer, accept } = await askedOnce(request, pay);
    if (await accepts(read, answer)) accept();
    return answer;
  };
  const at = place(request);
  return at ? locked(at.lock, whole) : whole();
}
