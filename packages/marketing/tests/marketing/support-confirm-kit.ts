// The passing seat's yes on a support matter passed up, and the pass
// that then writes to the client.
import { marketingTalkConfirm } from "@payroll/engine/marketing";
import {
  marketingAnswerSupport, type MarketingStore,
} from "../../src/marketing";

export async function confirmed(env: { store: MarketingStore;
  now: () => string }, client = "operator-own") {
  const l = await env.store.list(client, "consult",
    (c) => c.channel === "support");
  if (!l.ok) throw new Error(l.message);
  for (const { record, version } of l.records) {
    const m = marketingTalkConfirm(record, record.asker, "Received.",
      env.now());
    if (!m.ok) throw new Error(m.why);
    await env.store.replace(client, "consult", m.talk, version);
  }
  await marketingAnswerSupport(env,
    async () => ({ ok: false, message: "nobody is asked" }));
}
