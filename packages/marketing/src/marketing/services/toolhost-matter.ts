// The id an escalated matter is under.
import type { MarketingEscalateInput } from "@payroll/contract";
import { marketingTalkDue } from "@payroll/engine/marketing";
import { marketingKeyedId } from "./common";
import type { MarketingToolEnv } from "./toolhost-types";

/** The id the matter is under now: the first of its line whose talk has
 * not ended. An ended talk is kept, never taken for a new escalation. */
export async function marketingMatterKey(env: MarketingToolEnv,
  i: MarketingEscalateInput) {
  const { run, ports } = env;
  const matter = [run.task.id, String(i.to), i.reason,
    i.ref ? `${i.ref.artifact}/${i.ref.version}` : "-"];
  for (let n = 1; ; n += 1) {
    const key = marketingKeyedId("escalation", run.client, ...matter,
      ...(n === 1 ? [] : [String(n)]));
    const t = await ports.store.get(run.client, "consult", key);
    if (!t.ok || t.record.state !== "confirmed"
      || marketingTalkDue(t.record)) return key;
  }
}
