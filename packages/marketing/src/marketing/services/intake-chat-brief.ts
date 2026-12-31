// The whole brief as the client is shown it before the link, and its
// hash (LEDGER 4lq): their yes is the one read-back, so it names exactly
// what they saw. A changed answer changes the hash and needs a new yes.
// A store may hand an object's keys back in another order: the client
// reads the rows in a kept order, and the hash sorts them.
import { createHash } from "node:crypto";
import { MARKETING_RETIRED_LINES, type MarketingIntakeChatState }
  from "@payroll/contract";
import { marketingIntakeSet } from "./intake-chat-sets";
import { marketingIntakeLine } from "./intake-lines";

export const MARKETING_SETTLE = "Still to settle";

type Keys = { brief: string[]; form: string[] };

/** The keys of `now`: those in `had` first, as there, then the rest. */
function inOrder(had: readonly string[] | undefined, now: object) {
  const keys = Object.keys(now);
  const kept = (had ?? []).filter((k) => keys.includes(k));
  return [...kept, ...keys.filter((k) => !kept.includes(k))];
}

/** The system's own section closes the draft, as it is written. */
const settleLast = (keys: string[]) => keys.sort((a, b) =>
  Number(a === MARKETING_SETTLE) - Number(b === MARKETING_SETTLE));

const rowOrderOf = (st: MarketingIntakeChatState): Keys => ({
  brief: settleLast(inOrder(st.rowOrder?.brief, st.brief)),
  form: inOrder(st.rowOrder?.form, st.orderForm ?? {}) });

/** The record with its rows' order noted, for the store. */
export function marketingRowsKept(st: MarketingIntakeChatState):
MarketingIntakeChatState {
  const rowOrder = rowOrderOf(st);
  return rowOrder.brief.length + rowOrder.form.length === 0 ? st
    : { ...st, rowOrder };
}

/** The floor in the order of the service's questions, then the rest. */
function floorRows(st: MarketingIntakeChatState) {
  const asked = marketingIntakeSet(st.service).stages
    .flatMap((s) => s.questions.map((q) => q.field));
  // a retired line stays where it was approved
  const place = (k: string): number => {
    const gone = MARKETING_RETIRED_LINES[k];
    if (gone) return place(gone.after) + 0.5;
    return asked.includes(k) ? asked.indexOf(k) : asked.length;
  };
  return Object.keys(st.floor).sort()
    .sort((a, b) => place(a) - place(b))
    .map((k) => [k, st.floor[k]!] as const);
}

const said = (v: unknown): string => Array.isArray(v)
  ? v.map(said).join("; ")
  : v !== null && typeof v === "object"
    ? Object.keys(v).sort().map((k) =>
      `${k} ${said((v as Record<string, unknown>)[k])}`).join(", ")
    : String(v);

function text(st: MarketingIntakeChatState, keys: Keys): string {
  const answers = floorRows(st).map(([field, v]) =>
    `${marketingIntakeLine(st.service, field)?.what
      ?? MARKETING_RETIRED_LINES[field]?.what ?? field}: ${v.value}`);
  const form = keys.form.map((k) => `${k}: ${said(st.orderForm![k])}`);
  const draft = keys.brief.map((h) => `${h}: ${st.brief[h]}`);
  const liked = st.benchmarks.map((b) =>
    `You like ${"url" in b ? b.url
      : "handle" in b ? b.handle : b.named}: ${b.like}`);
  return [...answers, ...form, ...draft, ...liked,
    ...(st.deliverables ? ["We deliver:", ...st.deliverables.list] : []),
  ].join("\n");
}

/** Every answer, the draft brief and the list, nothing shortened. */
export const marketingBriefShown = (st: MarketingIntakeChatState) =>
  text(st, rowOrderOf(st));

export const marketingBriefHash = (st: MarketingIntakeChatState) =>
  createHash("sha256").update(text(st, {
    brief: Object.keys(st.brief).sort(),
    form: Object.keys(st.orderForm ?? {}).sort() })).digest("hex");

/** The client's own answers alone: how our lines are worded, ordered or
 * numbered is no part of it, so a yes outlives our changes to them. */
export const marketingOwnHash = (st: MarketingIntakeChatState) =>
  createHash("sha256").update(JSON.stringify([
    Object.keys(st.floor).sort().map((k) => [k, st.floor[k]!.value]),
    Object.keys(st.brief).sort().map((k) => [k, st.brief[k]]),
    said(st.orderForm ?? {}), said(st.benchmarks),
    st.deliverables?.list ?? []])).digest("hex");

/** Whether their yes still stands for the record as it is. */
export const marketingYesStands = (st: MarketingIntakeChatState,
  yes: { hash: string; own?: string | undefined }) =>
  yes.hash === marketingBriefHash(st)
  || yes.own === marketingOwnHash(st);
