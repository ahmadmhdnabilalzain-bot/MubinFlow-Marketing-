import { describe, expect, it } from "vitest";
import { marketingApplyMove } from "../../src/marketing/status";
import {
  approver, envelope, facts, signer, withApprover,
} from "./helpers";

describe("a major document sent back before the client approved it", () => {
  const e = withApprover();
  const signed = envelope(e, { status: "signed-off",
    signOff: { by: signer(e), date: "2026-12-02" },
    approval: { by: approver(e), date: "2026-12-02" },
    reviews: e.reviewers.map((by) => ({ by, verdict: "agree",
      date: "2026-12-02" })) });
  it.each([
    ["client-return", { kind: "client-return", name: "Noor",
      role: "owner", date: "2026-12-04" }],
    ["source-corrected", { kind: "source-corrected", by: e.producer,
      date: "2026-12-04", reason: "the brief changed" }],
  ] as const)("is approved afresh after %s", (_n, move) => {
    const r = marketingApplyMove(signed, move, facts(e, { major: true }));
    if (!r.ok) throw new Error(r.message);
    expect(r.envelope.approval).toBeUndefined();
    expect(r.envelope.signOff).toBeUndefined();
  });
});
