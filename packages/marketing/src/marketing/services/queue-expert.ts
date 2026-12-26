// Where the host waits for the client's approval of a piece, it first
// asks the client's "let the expert decide". Every fact the rule needs
// is read here from the stored records, never given by a caller. On
// yes the client-approve move is made with the approval the engine
// gave; on no the piece waits for the client as before, and says why.
import { marketingAboutDocument, marketingTalkShut } from "./talk-door";
import {
  MARKETING_VIEWER_HOLD, marketingHoldWords,
  type MarketingStoredDocument, type MarketingVisualEvidence,
} from "@payroll/contract";
import {
  marketingApplyMove, marketingCarriesArabic, marketingCatalogueEntry,
  marketingIsPieceDocument, marketingReviewersNotAsked,
  type MarketingMove, type MarketingStep,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingFindDocument } from "./queue-docs";
import { marketingAttentionHoldOf } from "./toolhost-review";
import { marketingKeyedId, marketingNow } from "./common";
import type { MarketingView } from "./orchestrator-facts";
import { marketingRequiredReviewers } from "./orchestrator-reviewers";
import { marketingExpertUseStep, marketingLiveChoice }
  from "./switches-expert";
import type { MarketingExpertOps } from "./switches-expert";
import { marketingTx } from "./queue-seat";
import { marketingVisualDocProblems } from "./floor-gate";
import {
  marketingActRefuse, type MarketingActAnswer, type MarketingActPorts,
} from "./queue-types";

/** A piece the expert did not approve, and why: it waits for a person. */
export type MarketingExpertHeld = { artifact: string; version: number;
  key?: string | undefined; why: string };
type Row = Record<string, unknown>;
const rows = (x: unknown): Row[] => (Array.isArray(x) ? x as Row[] : []);

/** What the stored document says of the claims and the viewer. */
export function marketingExpertReads(d: MarketingStoredDocument) {
  const body = d.body as Row;
  const claims = rows(body["claimsLog"]);
  const hold = MARKETING_VIEWER_HOLD;
  const limits = String(((body["summary"] as Row | undefined)
    ?.[hold.designField[1]]) ?? "");
  const waits = rows(body["stillToConfirm"]).filter((r) =>
    r["heldFor"] === hold.heldFor && r["who"] === hold.who);
  return {
    claims: { regulated: claims.some((c) => ["health", "finance", "tax"]
      .includes(String(c["type"]))),
    needsProof: claims.some((c) => c["status"] === "needs-document"
      || ["uncertain", "unsupported"].includes(String(c["confidence"]))
      || c["usageDecision"] === "ask-for-approval") },
    viewerHolds: [...waits.map((r) => String(r["item"])),
      ...(marketingHoldWords(limits) ? [limits] : [])],
  };
}

async function moneyOf(s: MarketingStoreOps, client: string,
  period: string) {
  const [b, r] = await Promise.all([s.get(client, "period-budget", period),
    s.list(client, "piece-reservation", (x) => x.period === period)]);
  if (!b.ok && b.code === "not-found") return "no-budget" as const;
  if (!b.ok || !r.ok) return null;
  const fils = r.records.reduce((n, x) => n + Number(
    x.record.reservedPrice.replace(".", "")), 0);
  return { stated: b.record.budgets.contentCreating,
    committed: `${Math.floor(fils / 100)}.${String(fils % 100)
      .padStart(2, "0")}`, adds: "0.00" };
}

async function raised(s: MarketingStoreOps, client: string, since: string) {
  const f = await s.list(client, "flag", (x) => x.raisedAt >= since);
  return f.ok ? f.records.map((x) => x.record.never) : null;
}

async function asked(s: MarketingStoreOps, v: MarketingView,
  step: MarketingStep, today: string,
  evidence: MarketingVisualEvidence | undefined):
  Promise<MarketingActAnswer<{ approved: boolean }>> {
  const ops = s as unknown as MarketingExpertOps;
  const live = await ops.list(v.client, "expert-choice",
    (c) => c.status === "active");
  if (!live.ok || live.records.length === 0) return marketingOk({
    approved: false });
  const found = await marketingFindDocument(s, v.client, step);
  const entry = marketingCatalogueEntry(step.artifact);
  const money = await moneyOf(s, v.client, v.period);
  const running = marketingLiveChoice(live.records, today)
    ?? live.records[0]!;
  const flags = await raised(s, v.client,
    String(running.record["chosenAt"]));
  if (money === "no-budget") return marketingActRefuse("facts-missing",
    "no budget is entered yet: nothing is reserved for the expert's choice");
  if (!found.ok || !entry || !money || !flags) return marketingActRefuse(
    "facts-missing", "a record the choice needs cannot be read");
  const d = found.found.record;
  const arabic = marketingCarriesArabic(JSON.stringify(d.body));
  if (arabic && v.arabicCheck) return marketingActRefuse("rule-refused",
    "the client sees a piece with Arabic first");
  const read = marketingExpertReads(d);
  const seen = step.key !== undefined && await marketingAttentionHoldOf(s,
    v.client, { type: "piece", id: step.key } as never);
  if (seen) read.viewerHolds.push("the viewer's latest report holds it");
  const used = await marketingExpertUseStep(ops, { client: v.client,
    covers: "piece", ref: { artifact: step.artifact,
      version: step.version }, envelope: d.envelope, major: v.major,
    required: marketingRequiredReviewers(entry.reviewers, v.scope, arabic,
      marketingReviewersNotAsked(d.envelope.artifact, d.body)),
    money, regulatedSector: v.regulated, flags, ...read }, today);
  if (!used.ok) return used;
  const floor = await marketingVisualDocProblems(s, v.client, step,
    evidence);
  if (floor.length > 0) return marketingActRefuse("rule-refused",
    floor.join("; "));
  const given = used.use.givenAs;
  const move: MarketingMove = step.kind === "release"
    ? { kind: "release", by: given.name, date: today, level: v.level,
      ...(d.envelope.clientApproval ? {} : { clientApproval: given }) }
    : { kind: "client-approve", ...given };
  const shut = step.kind === "release" ? await marketingTalkShut(s,
    v.client, marketingAboutDocument(d)) : null;
  if (shut) return marketingActRefuse("rule-refused", shut);
  const r = marketingApplyMove(d.envelope, move,
    { today, major: v.major, newerSignedOff: false });
  if (!r.ok) return marketingActRefuse("rule-refused", r.message);
  const w = await s.replace(v.client, "document",
    { ...d, envelope: r.envelope }, found.found.version);
  return w.ok ? marketingOk({ approved: true })
    : marketingActRefuse("store-failed", w.message);
}

/** Asks the choice for each piece waiting for the client's approval. */
export async function marketingExpertApprovals(
  p: Pick<MarketingActPorts, "store" | "clock" | "audit"
    | "visualEvidence">,
  v: MarketingView, waiting: readonly MarketingStep[],
): Promise<{ approved: number; held: MarketingExpertHeld[] }> {
  const out = { approved: 0, held: [] as MarketingExpertHeld[] };
  const at = await marketingNow(p);
  for (const step of waiting) {
    if (!["client-approve", "release"].includes(step.kind)
      || step.screen === "plan" || !at.ok || step.key === undefined
      || !marketingIsPieceDocument(step.artifact)) continue;
    const tx = await marketingTx(p.store, v.client, (s) =>
      asked(s, v, step, v.today,
      p.visualEvidence));
    const done = tx.ok && (tx as unknown as { approved: boolean }).approved;
    if (done) {
      out.approved += 1;
      await auditUse(p, v.client, step, at.instant);
    } else if (!tx.ok) {
      out.held.push({ artifact: step.artifact, version: step.version,
        key: step.key, why: tx.message });
    }
  }
  return out;
}

async function auditUse(p: Pick<MarketingActPorts, "store" | "audit">,
  client: string, step: MarketingStep, at: string) {
  const l = await (p.store as unknown as MarketingExpertOps).list(client,
    "expert-use", (u) => u.ref.artifact === step.artifact
      && u.ref.version === step.version);
  const use = l.ok ? l.records[0]?.record : undefined;
  if (!use) return;
  const signer = (use["chain"] as { role: string; by: string }[])
    .find((x) => x.role === "signer")!.by;
  await p.audit.append(client, { who: { kind: "agent",
    agent: signer as never }, at, kind: "move",
  refersTo: [String(use["choice"]), String(use["id"])],
  idempotencyKey: marketingKeyedId("audit-expert-use", String(use["id"])) });
}
