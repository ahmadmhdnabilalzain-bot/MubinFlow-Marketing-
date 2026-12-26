// The answer of a session with no tools and no web, or whose only tool
// hands the answer in, is kept by the print of its request, in the job's
// folder (tools/lib/paid-answers.mjs): a run that died is not sold it
// again. It is kept only once its reader took it. A session with any
// other tool or the web is never given to this.
import { accepts, answered } from "../../../tools/lib/paid-answers.mjs";

/** `pay()`'s answer or the one on file for `request`, which is all that
 * is asked, the client included. `accept` files it: call it once the
 * reader has taken the answer. */
export async function askedOnce<T>(request: Record<string, unknown>,
  pay: () => Promise<T>): Promise<{ answer: T; accept: () => void }> {
  const { got, accept, returned } = await answered(request, async () => ({
    is_error: false, value: await pay(), result: "answer",
    total_cost_usd: 0, usage: {} }), () => true);
  returned();
  return { answer: (got as { value: T }).value, accept };
}

/** The same, where `read` says at once whether the reader takes it. */
export async function keptAnswer<T>(request: Record<string, unknown>,
  pay: () => Promise<T>, read: (answer: T) => boolean): Promise<T> {
  const { answer, accept } = await askedOnce(request, pay);
  if (await accepts(read, answer)) accept();
  return answer;
}
