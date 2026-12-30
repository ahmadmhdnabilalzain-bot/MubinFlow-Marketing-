// The answer of a session with no tools and no web, or whose only tool
// hands the answer in, is kept by the client and the print of what was
// asked, in the job's folder (tools/lib/paid-answers.mjs): a run that died
// is not sold it again. It is kept only once its reader took it. A
// session with any other tool or the web is never given to this.
import path from "node:path";
import { printOf } from "../../../tools/lib/ask-print.mjs";
import { tryLock } from "../../../tools/lib/file-lock.mjs";
import { accepts, answered } from "../../../tools/lib/paid-answers.mjs";
import { jobDir, usageContext } from "../../../tools/lib/usage.mjs";

/** What is asked, whole. `client` is whose words these are; a session
 * that serves no client says "house". */
export type Kept = { client: string } & Record<string, unknown>;

/** The lock of one ask, or null where no job names a folder. */
function lockOf(request: Kept) {
  const c = usageContext();
  const dir = c.root && c.job ? jobDir(c.root, c.job) : null;
  return dir ? path.join(dir, "answers",
    `${printOf(request, c.job, c.step, c.role)}.lock`) : null;
}

/** Runs `fn` alone on `file` among all processes: a second one waits, and
 * a holder that died frees it (tools/lib/file-lock.mjs). */
async function alone<T>(file: string, fn: () => Promise<T>): Promise<T> {
  let release: (() => void) | null;
  while (!(release = tryLock(file))) {
    await new Promise((done) => setTimeout(done, 100));
  }
  try { return await fn(); } finally { release(); }
}

/** `pay()`'s answer, or the one on file for `request`. `read` says the
 * reader takes it; two workers at once pay once. */
export async function keptAnswer<T>(request: Kept, pay: () => Promise<T>,
  read: (answer: T) => boolean): Promise<T> {
  const lock = lockOf(request);
  if (!lock) return pay();
  return alone(lock, async () => {
    const { got, accept, reject, returned } = await answered(request,
      async () => ({ is_error: false, value: await pay(),
        result: "answer", total_cost_usd: 0, usage: {} }), () => true);
    returned();
    const answer = (got as { value: T }).value;
    // a refused answer is never served to the next run
    if (await accepts(read, answer)) accept();
    else reject();
    return answer;
  });
}
