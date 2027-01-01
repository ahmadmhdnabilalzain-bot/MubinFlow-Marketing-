// What a step's task is read from: its inputs, its document, and what
// was said in sending that document back.
import {
  marketingPointWords, marketingVisualKindOf,
} from "@payroll/contract";
import {
  marketingCatalogueEntry, marketingLifecycleRow, type MarketingStep,
} from "@payroll/engine/marketing";
import type { MarketingStore, MarketingStoreOps } from "../ports";
import {
  marketingAskOrder, marketingOrdersOf, marketingWorkTag,
} from "./order-of";
import { marketingChangeWork, marketingMine } from "./piece-work";
import type { MarketingView } from "./orchestrator-facts";
import type { MarketingReturned } from "./orchestrator-todo";
import { marketingOtherSlot } from "./doc-pick";

/** The newest brief of the order, or of no order: another order's
 * brief says nothing of this one's work. */
export const marketingOrderBrief = (v: MarketingView, job?: string) =>
  v.docs.filter((d) => d.envelope.artifact === "client-brief"
    && (job === undefined || d.jobNumber === undefined
      || d.jobNumber === job))
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];

/** What a step's task is built from. `job`: its order; what is another
 * order's alone is no input, as the store refuses a document citing it. */
export function marketingStepBuilt(s: MarketingStep, v: MarketingView,
  job?: string) {
  if (s.kind !== "start") return [{ artifact: s.artifact,
    version: s.version }];
  // every input the row names, conditional and cited ones too: the
  // task is built from whichever of them exists
  const row = marketingLifecycleRow(s.artifact);
  const named = [...(row?.needs ?? []), ...(row?.needsV2 ?? []),
    ...(row?.needsWhen ?? []),
    ...(row?.cites ?? [])].flatMap((n) => [n, ...(n.anyOf ?? [])])
    .map((n) => n.artifact);
  const others = (h: { artifact: string; version: number }) => {
    const all = job === undefined ? [] : v.docs.filter((d) =>
      d.envelope.artifact === h.artifact
      && d.envelope.version === h.version);
    return all.length > 0 && all.every((d) =>
      d.jobNumber !== undefined && d.jobNumber !== job);
  };
  return [...new Set(named)].flatMap((a) => v.have.filter((h) =>
    h.artifact === a && !marketingOtherSlot(h.key, s.key) && !others(h))
    .sort((x, y) => y.version - x.version).slice(0, 1)
    .map((h) => ({ artifact: h.artifact, version: h.version })));
}

const named = (s: MarketingStep, v: MarketingView) => v.docs.filter((x) =>
  x.envelope.artifact === s.artifact && x.envelope.version === s.version
  && x.key === s.key && (s.period === undefined || x.period === undefined
    || x.period === s.period));

/** The step's document. Where two orders have one of that name, the one
 * sent back is meant; where that too is both, neither is read. */
function docOf(s: MarketingStep, v: MarketingView) {
  const all = named(s, v);
  const one = (rows: typeof all) =>
    marketingOrdersOf(rows).length === 1 ? rows[0] : undefined;
  return one(all) ?? one(all.filter((x) =>
    x.envelope.status === "changes-requested"));
}

export function marketingOpenItems(s: MarketingStep, v: MarketingView):
  string[] {
  if (s.kind !== "submit") return [];
  return (docOf(s, v)?.envelope.openItems ?? []).map((o) => o.item);
}

/** False where the row that asks which order could not be filed. */
export async function marketingDocAsked(tx: MarketingStoreOps,
  client: string, s: MarketingStep, v: MarketingView, now: string) {
  if (s.kind === "start" || docOf(s, v)) return true;
  const orders = marketingOrdersOf(named(s, v));
  return orders.length <= 1
    || marketingAskOrder(tx as MarketingStore, client,
    `order document ${s.artifact} ${s.key ?? s.version}`,
      orders.map(marketingWorkTag), now);
}

/** What a submit step revises: whether it was returned, by whom it may
 * have been, and the reviewers who asked for a change or objected. */
export function marketingStepReturned(s: MarketingStep, v: MarketingView):
  MarketingReturned | undefined {
  const judges = ["review", "sign-off", "approve"].includes(s.kind);
  const d = s.kind === "submit" || judges ? docOf(s, v) : undefined;
  if (!d) return undefined;
  if (judges) {
    const own = (d.envelope.ledger ?? []).filter((p) => p.by === s.by
      && p.state === "open")
      .map((p) => `${p.id}: ${marketingPointWords(p)}`);
    return own.length === 0 ? undefined : { status: d.envelope.status,
      by: [], notes: [], own };
  }
  const row = marketingCatalogueEntry(s.artifact);
  const by: string[] = [];
  if (row?.signOff) by.push(row.signOff);
  if (row?.approval) by.push(row.approval.by);
  const notes = d.envelope.reviews.filter((r) => r.verdict !== "agree")
    .map((r) => `${r.by} said ${r.verdict}`
      + (r.note === undefined ? "" : `: ${r.note}`));
  const blocking = (d.envelope.ledger ?? []).filter((p) =>
    p.state === "open").map((p) =>
    `${p.id} (${p.by}): ${marketingPointWords(p)}`);
  return { status: d.envelope.status, by, notes, blocking };
}

/** `back` with what the client wrote in sending that version back. */
export async function marketingWithTheirs(tx: MarketingStoreOps, client: string,
  s: MarketingStep, back: MarketingReturned | undefined,
  jobNumber: string | undefined) {
  if (!back || s.kind !== "submit") return back;
  const match = (of: { artifact: string; version: number;
    key?: string | undefined }) => of.artifact === s.artifact
    && of.version === s.version && of.key === s.key;
  const sent = await tx.list(client, "client-change", (c) =>
    c.about.type === "document" ? match(c.about)
      : !!c.about.returned?.some(match));
  // unread is never "they said nothing": the task waits
  if (!sent.ok) return "unread" as const;
  // never another order's words; where it cannot be told, one row asks
  const held = [];
  for (const { record } of sent.records) {
    held.push({ ...await marketingChangeWork(tx, record), record });
  }
  const last = (await marketingMine(tx, client, s.key, held,
    { jobNumber }, { subject: `order words ${s.artifact} ${s.key
      ?? s.version} ${jobNumber ?? ""}`.trim() })).map((h) => h.record)
    .sort((a, b) => a.at.localeCompare(b.at)).at(-1);
  return last ? { ...back, theirs: last.wordsData,
    ofPost: last.about.type === "piece" } : back;
}

/** The floor sector of the order, for a step on a judged piece (LEDGER
 * 4pi): the sector the intake recorded on the client brief, never one
 * guessed from the facts; null for any other piece. */
export function marketingStepSector(s: MarketingStep, v: MarketingView,
  job?: string): string | null {
  if (marketingVisualKindOf(s.artifact) === null) return null;
  const doc = marketingOrderBrief(v, job);
  const sector = (doc?.body as { sector?: unknown } | undefined)?.sector;
  return typeof sector === "string" ? sector : null;
}

/** The words of an order's brief task: the signed chat comes first. */
