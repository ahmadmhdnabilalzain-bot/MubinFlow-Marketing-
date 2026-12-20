// Rounds used against rounds sold. Sold: `feedbackRounds` of the latest
// signed proposal. Used: the returns the host already counts on each
// document's envelope, for each piece (artifact and key). On a return
// the account manager gets an alarm at 80 per cent and at the limit;
// past the limit the next maker task waits on a signed new order,
// each of which pays for one further round. Nothing here is written by
// an agent: the host raises the alarms and holds the step.
import {
  marketingAlarmKey, type MarketingAlarmKind, type MarketingStoredDocument,
} from "@payroll/contract";
import {
  marketingAlarmWords, marketingAnswerBy, type MarketingStep,
} from "@payroll/engine/marketing";
import type { MarketingPorts, MarketingStoreOps } from "../ports";

type Doc = MarketingStoredDocument;
const SIGNED = ["signed-off", "released"];
const NOT_PIECES = ["proposal", "request-routing"];

/** One piece's rounds. */
export type MarketingRoundsRow = {
  artifact: string; key?: string; used: number; sold: number;
  /** Signed new orders that each pay for one further round. */
  extra: number;
  state: "ok" | "near" | "limit" | "held";
};

/** Rounds sold by the latest signed proposal, or null when it names
 * none (a proposal that says "not set" sells no count to meter). */
export function marketingRoundsSold(docs: readonly Doc[]): number | null {
  const top = docs.filter((d) => d.envelope.artifact === "proposal"
    && SIGNED.includes(d.envelope.status)).sort((a, b) =>
    b.envelope.version - a.envelope.version)[0];
  const n = (top?.body as { assumptions?: { approvals?:
    { feedbackRounds?: unknown } } } | undefined)?.assumptions?.approvals
    ?.feedbackRounds;
  return typeof n === "number" && n >= 1 ? n : null;
}

/** The meter of every piece that has been returned. */
export function marketingRoundsRows(docs: readonly Doc[]):
  MarketingRoundsRow[] {
  const sold = marketingRoundsSold(docs);
  if (sold === null) return [];
  const extra = docs.filter((d) => d.envelope.artifact === "request-routing"
    && SIGNED.includes(d.envelope.status)).length;
  const top = new Map<string, Doc>();
  for (const d of docs) {
    if (NOT_PIECES.includes(d.envelope.artifact)) continue;
    const k = `${d.envelope.artifact}/${d.key ?? ""}`;
    const had = top.get(k);
    if (!had || had.envelope.version < d.envelope.version) top.set(k, d);
  }
  return [...top.values()].flatMap((d) => {
    const used = d.envelope.returns ?? 0;
    if (used === 0) return [];
    const state = used > sold + extra ? "held"
      : used >= sold + extra ? "limit"
        : used * 5 >= sold * 4 && extra === 0 ? "near" : "ok";
    return [{ artifact: d.envelope.artifact,
      ...(d.key === undefined ? {} : { key: d.key }), used, sold, extra,
      state } satisfies MarketingRoundsRow];
  });
}

const subjectOf = (r: Pick<MarketingRoundsRow, "artifact" | "key">) =>
  `${r.artifact}${r.key === undefined ? "" : `:${r.key}`}`.slice(0, 80);

/** The steps that wait: a maker's revision of a piece whose rounds are
 * past what was sold and paid for. */
export function marketingRoundsHold(docs: readonly Doc[],
  steps: readonly MarketingStep[]): MarketingStep[] {
  const held = new Set(marketingRoundsRows(docs)
    .filter((r) => r.state === "held").map(subjectOf));
  return steps.filter((s) => s.kind !== "submit"
    || !held.has(subjectOf({ artifact: s.artifact,
      ...(s.key === undefined ? {} : { key: s.key }) })));
}

/** The words and kind of the alarm a row calls for, if any. */
function alarmFor(r: MarketingRoundsRow):
  { kind: MarketingAlarmKind; figures: string; what: string } | null {
  if (r.state === "ok") return null;
  const figures = `${subjectOf(r)}: ${r.used} of ${r.sold + r.extra} `
    + "rounds used. A further round needs a signed request-routing; the "
    + "operations manager gives the evidence for it.";
  const what = `${r.used} of ${r.sold + r.extra} rounds used`;
  return { kind: r.state === "near" ? "rounds-near" : "rounds-limit",
    figures, what };
}

/** On a return of a piece: raises the alarm its meter calls for, once
 * for each kind and piece. Says the kinds raised now. */
export async function marketingRoundsOnReturn(
  ports: Pick<MarketingPorts, "clock">, ops: MarketingStoreOps,
  client: string, ref: { artifact: string; key?: string }):
  Promise<MarketingAlarmKind[]> {
  const all = await ops.list(client, "document");
  const now = await ports.clock.now();
  if (!all.ok || !now.ok) return [];
  const row = marketingRoundsRows(all.records.map((x) => x.record))
    .find((r) => subjectOf(r) === subjectOf(ref));
  const a = row === undefined ? null : alarmFor(row);
  if (row === undefined || a === null) return [];
  const alarm = { client, kind: a.kind, subject: subjectOf(row),
    raisedAt: now.instant, answerBy: marketingAnswerBy(now.instant),
    figures: a.figures.slice(0, 400),
    clientWords: marketingAlarmWords(a.kind, a.what).slice(0, 400),
    owner: "account-manager" };
  if (marketingAlarmKey(alarm).length === 0) return [];
  const w = await ops.create(client, "alarm", alarm);
  return w.ok ? [a.kind] : [];
}
