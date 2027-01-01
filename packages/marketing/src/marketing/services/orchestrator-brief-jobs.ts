// One brief for each order whose chat the client confirmed: its steps
// are worked out from that order's brief alone and carry its job, so
// the task, the document, the review and the sign-off all follow it.
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import {
  marketingHaveOf, marketingBriefUnknownOf, type MarketingView,
} from "./orchestrator-facts";
import { marketingStoredFactsOf } from "./stored-facts";
import { marketingStepsOf } from "./orchestrator-steps";

const BRIEF = "client-brief";

/** The jobs of the orders that have a confirmed chat, oldest first. */
async function briefJobs(store: Pick<MarketingStoreOps, "list">,
  client: string) {
  const [jobs, chats] = await Promise.all([store.list(client, "job"),
    store.list(client, "intake-chat", (c) => c.status === "handed-over")]);
  if (!jobs.ok || !chats.ok) return [];
  const orders = new Set(chats.records.map((r) => r.record.order));
  return jobs.records.map((r) => r.record)
    .filter((j) => j.order !== undefined && orders.has(j.order))
    .sort((a, b) => a.n - b.n);
}

function viewOf(v: MarketingView, job: string): MarketingView {
  const docs = v.docs.filter((d) => d.envelope.artifact !== BRIEF
    || d.jobNumber === job);
  const { stockHolds: _s, ...rest } = v;
  return { ...rest, docs, have: docs.map(marketingHaveOf),
    briefUnknown: marketingBriefUnknownOf(docs),
    ...marketingStoredFactsOf(docs, v.jobs ?? [], v.today) };
}

/** `steps` with the brief's steps taken order by order. Versions are
 * apart for each job, so an approval by version names one brief. */
export async function marketingBriefSteps(
  store: Pick<MarketingStoreOps, "list">, v: MarketingView,
  steps: MarketingStep[]): Promise<MarketingStep[]> {
  const jobs = await briefJobs(store, v.client);
  if (jobs.length === 0) return steps;
  const out = steps.filter((s) => s.artifact !== BRIEF);
  for (const j of jobs) {
    const own = marketingStepsOf(viewOf(v, j.number), []);
    if (!own.ok) continue;
    out.push(...own.steps.filter((s) => s.artifact === BRIEF)
      .map((s) => ({ ...s, job: j.number, ...(s.kind === "start"
        ? { version: (j.n - 1) * 100 + 1 } : {}) })));
  }
  return out;
}
