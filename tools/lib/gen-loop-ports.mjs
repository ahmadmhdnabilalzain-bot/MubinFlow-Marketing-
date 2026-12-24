// The loop's ports over the seat calls the sites already have: an
// `ask({ model, system, task, files })` (claudeAsk, or a deps stub)
// becomes the loop's model port, so every call of the loop passes the
// usage gateway the caller wrapped it in (job, step, cap, door).
import { generate, HELD_NOTE } from "./gen-loop.mjs";
import { directPicture } from "./picture-direction.mjs";

/** The model port over an ask function; it is told the loop step
 * (draft, review, adjust) so the caller can name its usage step. */
export function askPorts(ask, extra = {}) {
  const cost = { usd: 0 };
  return { cost, ...extra, model: async (c) => {
    const r = await ask({ model: c.model, system: c.system,
      task: c.task, files: c.files ?? [], step: c.step,
      carried: c.carried });
    cost.usd += r.costUsd ?? 0;
    return { text: r.text, model: r.model ?? c.model,
      ...(r.callId ? { callId: r.callId } : {}) };
  } };
}

/** Runs the loop for a seat site: `ask` is the site's own call. The
 * result is { content, draft, record, held, costUsd }: `held` is true
 * while 4ts holds the review, and then nothing is final. */
export async function generateWith(job, ask, extra = {}) {
  const ports = askPorts(ask, extra);
  // 5ck: a picture road that directs has its direction before any draft
  const directed = job.directs && !job.direction
    ? { ...job, direction: await directPicture({ brief: job.task,
      leading: false, ask: (c) => ask({ ...c, step: 'direction',
        files: [] }) }) } : job;
  ports.cost.usd += directed.direction?.costUsd ?? 0;
  const a = await generate(directed, ports);
  return { ...a, held: a.record.status === "review-held",
    costUsd: ports.cost.usd };
}

export { HELD_NOTE };
