// The whole brief as the client is shown it before the link, and its
// hash (LEDGER 4lq): their yes is the one read-back, so it names exactly
// what they saw. A changed answer changes the hash and needs a new yes.
// The order of the rows is fixed here and never the record's: a store
// may hand the keys back in another order.
import { createHash } from "node:crypto";
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingIntakeSet } from "./intake-chat-sets";
import { marketingIntakeLine } from "./intake-lines";

const sorted = <T>(o: Record<string, T>): [string, T][] =>
  Object.keys(o).sort().map((k) => [k, o[k]!]);

/** The floor in the order of the service's questions, then the rest. */
function floorRows(st: MarketingIntakeChatState) {
  const asked = marketingIntakeSet(st.service).stages
    .flatMap((s) => s.questions.map((q) => q.field));
  const place = (k: string) =>
    asked.includes(k) ? asked.indexOf(k) : asked.length;
  return sorted(st.floor).sort(([a], [b]) => place(a) - place(b));
}

const said = (v: unknown): string => Array.isArray(v)
  ? v.map(said).join("; ")
  : v !== null && typeof v === "object"
    ? sorted(v as Record<string, unknown>)
      .map(([k, x]) => `${k} ${said(x)}`).join(", ")
    : String(v);

/** Every answer, the draft brief and the list, nothing shortened. */
export function marketingBriefShown(st: MarketingIntakeChatState): string {
  const answers = floorRows(st).map(([field, v]) =>
    `${marketingIntakeLine(st.service, field)?.what ?? field}: ${v.value}`);
  const form = sorted(st.orderForm ?? {}).map(([k, v]) =>
    `${k}: ${said(v)}`);
  const draft = sorted(st.brief).map(([h, t]) => `${h}: ${t}`);
  const liked = st.benchmarks.map((b) =>
    `You like ${"url" in b ? b.url
      : "handle" in b ? b.handle : b.named}: ${b.like}`);
  return [...answers, ...form, ...draft, ...liked,
    ...(st.deliverables ? ["We deliver:", ...st.deliverables.list] : []),
  ].join("\n");
}

export const marketingBriefHash = (st: MarketingIntakeChatState) =>
  createHash("sha256").update(marketingBriefShown(st)).digest("hex");
