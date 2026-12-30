// The whole brief as the client is shown it before the link, and its
// hash (LEDGER 4lq): their yes is the one read-back, so it names exactly
// what they saw. A changed answer changes the hash and needs a new yes.
import { createHash } from "node:crypto";
import type { MarketingIntakeChatState } from "@payroll/contract";
import { marketingIntakeLine } from "./intake-lines";

const said = (v: unknown): string => Array.isArray(v)
  ? v.map(said).join("; ")
  : v !== null && typeof v === "object"
    ? Object.entries(v).map(([k, x]) => `${k} ${said(x)}`).join(", ")
    : String(v);

/** Every answer, the draft brief and the list, nothing shortened. */
export function marketingBriefShown(st: MarketingIntakeChatState): string {
  const answers = Object.entries(st.floor).map(([field, v]) =>
    `${marketingIntakeLine(st.service, field)?.what ?? field}: ${v.value}`);
  const form = Object.entries(st.orderForm ?? {}).map(([k, v]) =>
    `${k}: ${said(v)}`);
  const draft = Object.entries(st.brief).map(([h, t]) => `${h}: ${t}`);
  const liked = st.benchmarks.map((b) =>
    `You like ${"url" in b ? b.url
      : "handle" in b ? b.handle : b.named}: ${b.like}`);
  return [...answers, ...form, ...draft, ...liked,
    ...(st.deliverables ? ["We deliver:", ...st.deliverables.list] : []),
  ].join("\n");
}

export const marketingBriefHash = (st: MarketingIntakeChatState) =>
  createHash("sha256").update(marketingBriefShown(st)).digest("hex");
