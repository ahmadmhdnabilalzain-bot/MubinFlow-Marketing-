// LEDGER 5di: every document a service keeps has a row in the
// lifecycle, something that starts it, and everything it needs is kept.
import { describe, expect, it } from "vitest";
import {
  MARKETING_CAMPAIGN_DOCUMENTS, MARKETING_LIFECYCLE,
  MARKETING_PIECE_DOCUMENTS, MARKETING_SERVICES, MARKETING_STARTS_ON,
} from "@payroll/contract";
import { MARKETING_TRIGGERED } from "../../src/marketing/triggers";

type Need = { artifact: string; anyOf?: Need[] };
type Row = { cadence: string; needs: Need[]; needsWhen?: Need[] };
const ROWS = MARKETING_LIFECYCLE as unknown as Record<string, Row>;
const KEPT = [...new Set((MARKETING_SERVICES as unknown as
  { artifacts: readonly string[] }[]).flatMap((s) => s.artifacts))];

/** Started by a trigger: the lifecycle's own rules, and the two the
 * orchestrator raises from events (orchestrator-steps.ts). */
const BY_TRIGGER = new Set<string>([
  ...Object.values(MARKETING_STARTS_ON as Record<string,
    { starts: readonly string[] }[]>).flatMap((r) =>
    r.flatMap((x) => x.starts)),
  ...Object.values(MARKETING_PIECE_DOCUMENTS as Record<string,
    readonly string[]>).flat(),
  ...MARKETING_CAMPAIGN_DOCUMENTS, "escalation", "work-request",
]);
/** No starter, before the services were cut too; the list may only
 * shrink. */
const NO_STARTER = ["disclosure-record", "meeting-notes",
  "publishing-log", "request-routing", "review-decision", "sop",
  "usage-report"];

describe("the documents the services keep", () => {
  it("each has a lifecycle row", () => {
    expect(KEPT.filter((id) => !ROWS[id])).toEqual([]);
  });
  it("each has something that starts it, but for the known ones", () => {
    const none = KEPT.filter((id) => ROWS[id]
      && (MARKETING_TRIGGERED as readonly string[])
        .includes(ROWS[id].cadence) && !BY_TRIGGER.has(id));
    expect(none.sort()).toEqual(NO_STARTER);
  });
  it("everything each one needs is kept", () => {
    const lost = KEPT.flatMap((id) => [...ROWS[id]?.needs ?? [],
      ...ROWS[id]?.needsWhen ?? []].flatMap((n) => [n, ...n.anyOf ?? []])
      .filter((n) => !KEPT.includes(n.artifact))
      .map((n) => `${id} needs ${n.artifact}`));
    expect(lost).toEqual([]);
  });
});
