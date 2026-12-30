// The client's own part, played by the test as the pilot's decisions
// file would carry it: one decision for each stop, keyed by the piece.
import type { MarketingStep } from "@payroll/engine/marketing";
import type { DecisionList } from "./decisions";

/** One decision for each stop the client owns; none twice. */
export function answerAll(waiting: readonly MarketingStep[],
  have: DecisionList): DecisionList {
  const out = [...have];
  for (const s of waiting) {
    // the owner pays once the recommendation is approved, as a client
    // pays after their choice is confirmed (5dr)
    if (s.artifact === "agency-recommendation"
      && !out.some((d) => d.kind === "pay")) {
      out.push({ kind: "pay", id: "pay-1", by: "owner",
        at: new Date().toISOString() });
    }
    const kind = s.kind === "release" ? "release-document"
      : s.kind === "client-approve" ? "approve-document" : undefined;
    if (!kind) continue;
    const id = `${kind}-${s.artifact}-${s.version}${
      s.key ? `-${s.key}` : ""}`;
    if (out.some((d) => d.id === id)) continue;
    out.push({ kind, id, by: "owner", at: new Date().toISOString(),
      artifact: s.artifact, version: s.version,
      ...(s.artifact === "agency-recommendation"
        ? { tier: "standard" } : {}),
      ...(s.key ? { key: s.key } : {}) } as never);
  }
  return out;
}
