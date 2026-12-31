// A client brief is refused at submit for its own faults: a value
// stated with no source, an observation written as the client's word,
// a line left out that the intake already answers. An honest "not known"
// is never refused: the team is told which lines were left out.
import { marketingSignedFor } from "./intake-signed";
import {
  marketingBriefAsks, marketingBriefReview, type BriefFault,
} from "@payroll/engine/marketing";
import {
  MarketingPositioning, marketingPositioningFaults,
  type MarketingArtifactSubmitInput, type MarketingClientIntake,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";
import { marketingGapRow } from "./asked-gap";
import { marketingToolNo, type MarketingToolEnv } from "./toolhost-types";

// The proposal rule is judged by the account manager's checklist and
// the proposal itself; here only the faults that need no proposal.
const OWN: readonly string[] = ["unsourced-value", "observed-as-stated",
  "already-answered"];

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

/** A brief just filed: what it left out goes to our team in one row, as
 * a fault of our checklist (5dq). False where that could not be saved. */
export async function marketingBriefLeftOut(env: MarketingToolEnv,
  i: MarketingArtifactSubmitInput): Promise<boolean> {
  if (i.document.envelope.artifact !== "client-brief") return true;
  const left = marketingBriefAsks(i.document.body).map((a) => a.field);
  if (left.length === 0) return true;
  const now = await env.ports.clock.now();
  if (!now.ok) return false;
  for (const [n, names] of rowsOfNames(left).entries()) {
    const row = await marketingGapRow(env, `client-brief${n ? `-${n + 1}`
      : ""}`, `Left out of the brief, nobody has them: ${names}.`,
    now.instant);
    if (row === null) return false;
    const told = await env.ports.notify.put(env.run.client, { to:
      { kind: "operator" }, kind: "operator-advice", refersTo: [row],
    idempotencyKey: row });
    if (!told.ok) return false;
  }
  return true;
}

/** Every name, in as many runs as a row's words hold: none is cut. */
function rowsOfNames(names: string[]): string[] {
  const out = [""];
  for (const name of names) {
    const last = out[out.length - 1]!;
    if (last.length + name.length > 1500) out.push(name);
    else out[out.length - 1] = last ? `${last}, ${name}` : name;
  }
  return out;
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
