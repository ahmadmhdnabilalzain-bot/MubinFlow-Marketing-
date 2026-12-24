import { describe, expect, it } from "vitest";
import {
  MARKETING_ARTIFACTS, type MarketingAgentId,
} from "@payroll/contract";
import { marketingMovesOf } from "../../src/marketing/lifecycle-moves";
import { marketingApplyMove } from "../../src/marketing/status";
import { envelope, facts, TODAY } from "./helpers";

const moveFacts = { client: "test-client", today: TODAY, level: 1,
  major: false } as never;

describe.each([["client-update", "quality-reviewer"],
  ["client-update", "arabic-editor"]] as const)(
  "%s, signer-less, returned by %s", (id, by) => {
    const e = MARKETING_ARTIFACTS.find((a) => a.id === id)!;
    const env = envelope(e, { status: "draft",
      author: e.producer as MarketingAgentId });
    const back = marketingApplyMove(env, { kind: "review", by,
      verdict: "object", date: TODAY },
    { ...facts(e), carriesArabic: true });

    it("goes back to its maker for the next version", () => {
      expect(back.ok && back.envelope.status).toBe("changes-requested");
      const steps = marketingMovesOf({ artifact: e.id, version: 1,
        status: "changes-requested", clientApproved: false,
        reviewedBy: [by] }, moveFacts);
      expect(steps.map((s) => [s.kind, s.by])).toEqual(
        [["submit", e.producer]]);
    });
    it("takes that step", () => {
      if (!back.ok) throw new Error(back.message);
      const next = marketingApplyMove(back.envelope,
        { kind: "submit", by: e.producer as MarketingAgentId }, facts(e));
      expect(next.ok && next.envelope.status).toBe("draft");
      expect(next.ok && next.envelope.reviews).toEqual([]);
    });
  });
