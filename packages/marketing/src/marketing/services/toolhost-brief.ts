// A client brief is refused at submit for its own faults: a value
// stated with no source, an observation written as the client's word,
// a question the intake already answers, a missing question, a question
// about what the brief holds. An honest "not known" is never refused.
import {
  marketingBriefReview, type BriefFault,
} from "@payroll/engine/marketing";
import type { MarketingArtifactSubmitInput } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

// The proposal rule is judged by the account manager's checklist and
// the proposal itself; here only the faults that need no proposal.
const OWN: readonly string[] = ["unsourced-value", "observed-as-stated",
  "already-answered", "no-question", "question-without-gap"];

const sentence = (f: BriefFault) => `${f.field}: ${f.why}`;

/** The refusal for a client brief with a fault of its own, or null. */
export async function marketingBriefCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  if (i.document.envelope.artifact !== "client-brief") return null;
  const client = env.run.client;
  const [t, p, b] = await Promise.all([tx.get(client, "intake", client),
    tx.get(client, "profile", client), tx.list(client, "period-budget")]);
  // What the client wrote: the notes and the sums entered at set-up.
  const sums = b.ok ? b.records.flatMap((r) => {
    const x = r.record.budgets;
    const c = Number(x.contentCreating);
    const o = Number(x.boostingAndOthers);
    return [c, o, c + o].map((n) => `AED ${n.toFixed(2)}`);
  }) : [];
  const stated = `${t.ok ? t.record.notesData : ""}\n${sums.join("\n")}`;
  const cameBy = p.ok && (p.record as { cameBy?: string }).cameBy
    === "proposal" ? "proposal" as const : "self-serve" as const;
  const r = marketingBriefReview({ cameBy, body: i.document.body,
    stated, observed: "" });
  if (r.ok) return null;
  const own = r.faults.filter((f) => OWN.includes(f.code));
  return own.length === 0 ? null : marketingToolNo("not-ready",
    "the brief is returned for: " + own.map(sentence).join("; "));
}
