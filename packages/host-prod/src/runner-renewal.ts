// The renewal notice's runner step (LEDGER 4ez, 4uo): seven days before
// a paid period of a monthly service (SEO, social, ads) ends, whoever
// paid it is told it ends and may confirm and pay the next one. The
// notice charges nothing and sends once for a period (the billing door
// keeps what it sent); this step only asks, for each paid monthly order.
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
        out.push({ client, period, ...(await billing.renewal({ client,
          period, daysBefore: DAYS_BEFORE }) as object) });
      }
    });
    return out;
  } };
}
