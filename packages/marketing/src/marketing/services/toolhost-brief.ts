// A client brief is refused at submit for its own faults: a value
// stated with no source, an observation written as the client's word,
// a question the intake already answers, a missing question, a question
// about what the brief holds. An honest "not known" is never refused.
import { marketingSignedFor } from "./intake-signed";
import {
  marketingBriefReview, type BriefFault,
} from "@payroll/engine/marketing";
import {
  MarketingPositioning, marketingPositioningFaults,
  type MarketingArtifactSubmitInput, type MarketingClientIntake,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

// The proposal rule is judged by the account manager's checklist and
// the proposal itself; here only the faults that need no proposal.
const OWN: readonly string[] = ["unsourced-value", "observed-as-stated",
  "already-answered", "no-question", "question-without-gap",
  "recorded-question"];

// The brief fields a licence or profile reading already holds.
const READ_AT: Record<string, string> = { name_en: "snapshot.legalName",
  number: "snapshot.licenceNumber", authority: "snapshot.licenceAuthority",
  place: "snapshot.address", contact: "snapshot.phone" };

/** What the intake already holds, as brief fields (`LEDGER.md` 4bp). */
function recordedFrom(t: MarketingClientIntake | null,
  profile: boolean): string[] {
  const read = (t?.reads ?? []).flatMap((r) => r.fields)
    .map((f) => READ_AT[f.field]).filter((x): x is string => !!x);
  const links = t && (t.website || t.socialLinks.length > 0)
    ? ["channelsAndHistory.accounts"] : [];
  return [...new Set([...read, ...links,
    ...(profile ? ["snapshot.legalName"] : [])])];
}

const sentence = (f: BriefFault) => `${f.field}: ${f.why}`;

// a positioning is judged where the brief holds one (4zd)
function positioningFaults(body: unknown): string[] {
  const p = MarketingPositioning.safeParse(
    (body as { positioning?: unknown }).positioning);
  return p.success ? marketingPositioningFaults(p.data)
    .map((f) => `positioning: ${f}`) : [];
}

/** The refusal for a client brief with a fault of its own, or null. */
export async function marketingBriefCheck(env: MarketingToolEnv,
  tx: MarketingStoreOps, i: MarketingArtifactSubmitInput) {
  if (i.document.envelope.artifact !== "client-brief") return null;
  const client = env.run.client;
  const [t, p, b] = await Promise.all([tx.get(client, "intake", client),
    tx.get(client, "profile", client), tx.list(client, "period-budget")]);
  const entered = b.ok ? b.records.flatMap((r) => [
    `AED ${r.record.budgets.contentCreating}`,
    `AED ${r.record.budgets.boostingAndOthers}`]).join("\n") : "";
  // the order's signed chat is the client's word too
  const job = env.run.task.jobNumber;
  const signed = job === undefined ? null
    : await marketingSignedFor({ store: tx, files: env.ports.files },
      env.run.client, job);
  const stated = [t.ok ? t.record.notesData : "", ...Object.values(
    signed?.floor ?? {}).map((x) => x.value)].filter(Boolean).join("\n");
  const r = marketingBriefReview({ body: i.document.body,
    stated, observed: "", entered,
    recorded: recordedFrom(t.ok ? t.record : null, p.ok) });
  const own = [...(r.ok ? [] : r.faults.filter((f) => OWN.includes(f.code))
    .map(sentence)), ...positioningFaults(i.document.body)];
  return own.length === 0 ? null : marketingToolNo("not-ready",
    "the brief is returned for: " + own.join("; "));
}
