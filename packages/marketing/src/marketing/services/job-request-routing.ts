// A request that is not a revision, or comes after the order's rounds
// are used (LEDGER 4qy): it is not priced by anyone. The request is
// recorded for the client's file, the client is told it is outside the
// order and can be added as a new order, and no round opens. There is
// no quote, no price and no payment here.
import { marketingClientLine, type MarketingJobBy,
  type MarketingJobRequestRouting } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import { marketingFiledFor, marketingUnfiled } from "./chat-once";
import type { MarketingJobEnv } from "./job";
import { marketingLogIn } from "./job";

type A<T extends object = object> = Promise<MarketingAnswer<T, string>>;

/** What the client is told, in both languages. */
export const MARKETING_OUTSIDE_ORDER =
  marketingClientLine("outside.line");

/** Records the request as outside the order (state kept as it was
 * written; nothing waits for a price). */
export function marketingRequestRoutingOpen(env: MarketingJobEnv,
  by: MarketingJobBy, o: { client: string; job: string; request: string;
    reason: MarketingJobRequestRouting["reason"];
    answers?: string[] | undefined }): A<{ n: number }> {
  return env.store.transaction(o.client, async (tx) => {
    const all = await tx.list(o.client, "job-request-routing",
      (x) => x.jobNumber === o.job);
    if (!all.ok) return all;
    const filed = all.records.map((x) => x.record);
    const had = marketingFiledFor(filed, o.answers,
      (r) => r.request === o.request);
    if (had) return marketingOk({ n: had.n });
    const n = all.records.length + 1;
    const rec: MarketingJobRequestRouting = { client: o.client,
      jobNumber: o.job, n, request: o.request, reason: o.reason,
      state: "recorded", askedAt: env.now(),
      ...(o.answers?.length
        ? { answers: marketingUnfiled(filed, o.answers) } : {}) };
    const put = await tx.create(o.client, "job-request-routing", rec);
    if (!put.ok) return put;
    const ev = await marketingLogIn(tx, env.now, { client: o.client,
      job: o.job, by, kind: "adjustment", ref: `new order ${n}`,
      what: `New order ${n} opened (${o.reason}): ${o.request}` });
    return ev.ok ? marketingOk({ n }) : ev;
  });
}
