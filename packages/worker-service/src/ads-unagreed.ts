// A paid ads order with no agreed budget on it (LEDGER 4gr, 4hn).
import type { JobEnv, JobRan } from "./jobs";

/** No agreed budget known: nothing is spent, and the Account Manager
 * is told once. */
export async function adsUnagreed(e: JobEnv, client: string, order: string,
  at: string): Promise<JobRan> {
  const key = `${client}/ads-budget/${order}`;
  if (!await e.records.get("senior-queue", key)) {
    await e.records.put("senior-queue", key, { client, order,
      seat: "account-manager", kind: "ad-budget-not-agreed",
      status: "open", at, reasons: ["no monthly ad budget the client "
        + "said yes to is on this paid order: nothing is spent"] });
  }
  return { job: `ads-order:${order}`, slot: "no-agreed-budget",
    state: "held" };
}
