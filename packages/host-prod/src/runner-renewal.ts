// The renewal notice's runner step (LEDGER 4ez, 4uo): seven days before
// a paid period of a monthly service (SEO, social, ads) ends, the
// client's owner is told the next period awaits their approval. The
// notice itself charges nothing and sends once for a period (the
// billing door keeps what it sent); this step
// only asks, for each client's paid monthly order, with the owner named
// from the plan approval of that period, else from the accepted terms.
import { marketingPeriodKey } from "@payroll/contract";
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";
import { hostServices } from "./services";
import type { RunnerStep } from "./runner-steps";

const DAYS_BEFORE = 7;

/** The services that run period after period, each told its renewal
 * the same way: search (SEO and GEO), social and ads. */
export const RENEWING_SERVICES: readonly string[] = ["organic-social",
  "paid-social", "search-optimisation", "paid-search", "paid"];

async function ownerOf(h: ProdHost, client: string, period: string):
  Promise<string | undefined> {
  const a = await h.ports.store.list(client, "plan-approval",
    (x) => x.period === period);
  const first = a.ok ? a.records[0]?.record.approvedBy.userId : undefined;
  if (first) return first;
  const t = await h.ports.store.list(client, "terms");
  return t.ok ? t.records[0]?.record.by.userId : undefined;
}

/** The step: asks once a day; the door sends once a period. */
export function renewalStep(h: ProdHost): RunnerStep {
  return { id: "renewal-notice", agent: "account-manager",
    everyMs: 60 * 60_000, run: async () => {
    const billing = hostServices(h).billing;
    const out: unknown[] = [];
    const ids = await h.ports.store.operatorViewClientIds();
    await eachClient(ids.ok ? ids.clients : [], async (client) => {
      const l = await h.ports.store.list(client, "signup-order",
        (o) => o.state === "paid"
          && RENEWING_SERVICES.includes(o.service ?? ""));
      for (const o of l.ok ? l.records.map((r) => r.record) : []) {
        const period = marketingPeriodKey(o.period);
        const ownerUserId = await ownerOf(h, client, period);
        out.push({ client, period, ...(await billing.renewal({ client,
          period, daysBefore: DAYS_BEFORE,
          ...(ownerUserId ? { ownerUserId } : {}) }) as object) });
      }
    });
    return out;
  } };
}
