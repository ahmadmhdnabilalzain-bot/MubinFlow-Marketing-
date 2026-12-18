import { describe, expect, it } from "vitest";
import { z } from "zod";
import { MarketingServiceId, marketingArtifact } from "@payroll/contract";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import {
  approver, envelope, facts, otherThan, plain, signer, withApprover,
} from "./helpers";
import type { Entry } from "./helpers";

const D1 = "2026-12-02";
const D2 = "2026-12-04";
const back = (e: Entry, by = approver(e), date = D2): MarketingMove =>
  ({ kind: "return", by, date });
const signed = (e: Entry, over: object = {}) => envelope(e, {
  status: "signed-off", signOff: { by: signer(e), date: D1 },
  reviews: e.reviewers.map((by) => ({ by, verdict: "agree", date: D1 })),
  ...over });
const run = (e: Entry, env = signed(e), f: object = { major: true },
  m = back(e)) => marketingApplyMove(env, m, facts(e, f));
const code = (r: ReturnType<typeof run>) => (r.ok ? "ok" : r.code);

describe("the approver returns a major, signed-off document", () => {
  const e = withApprover();
  it("sends it to changes-requested, without the sign-off", () => {
    const r = run(e);
    expect(r.ok && r.envelope.status).toBe("changes-requested");
    expect(r.ok && r.envelope.signOff).toBeUndefined();
    expect(r.ok && r.envelope.reviews).toHaveLength(e.reviewers.length);
  });
  it("leaves an envelope that still parses", () => {
    const r = run(e);
    const schema = marketingArtifact(e.id, z.unknown());
    expect(r.ok && schema.safeParse({ envelope: r.envelope,
      body: null }).success).toBe(true);
  });
  it("the author then submits again, which clears the reviews", () => {
    const r = run(e);
    if (!r.ok) throw new Error("not returned");
    const s = marketingApplyMove(r.envelope,
      { kind: "submit", by: e.producer }, facts(e, { major: true }));
    expect(s.ok && s.envelope.status).toBe("in-review");
    expect(s.ok && s.envelope.reviews).toEqual([]);
  });
  it("next steps propose the author's submit", () => {
    const answer = marketingNextSteps([{ artifact: e.id, version: 1,
      status: "changes-requested", clientApproved: false }],
    { major: true, conditions: [], client: "walk-client",
      period: "2026-12-01-31d",
      today: "2026-12-20", level: 1, scope: MarketingServiceId.options
        .filter((x) => x !== "agency-only") });
    const steps = (answer.ok ? answer.steps : [])
      .filter((x) => x.kind !== "start");
    expect(steps).toEqual([{ kind: "submit", artifact: e.id, version: 1,
      by: e.producer }]);
  });
});

describe("every other case is refused with the existing codes", () => {
  const e = withApprover();
  it("another actor, the signer included", () => {
    const who = otherThan(approver(e));
    expect(code(run(e, signed(e), { major: true }, back(e, who))))
      .toBe("wrong-actor");
    expect(code(run(e, signed(e), { major: true },
      back(e, signer(e))))).toBe("wrong-actor");
  });
  it("a document that is not major", () => {
    expect(code(run(e, signed(e), { major: false }))).toBe("not-major");
  });
  it("a document already approved", () => {
    const env = signed(e, { approval: { by: approver(e), date: D1 } });
    expect(code(run(e, env))).toBe("already-approved");
  });
  it("an artifact with no approver", () => {
    const p = plain();
    expect(code(run(p, signed(p), { major: true }, back(p, signer(p)))))
      .toBe("wrong-status");
  });
  it.each(["draft", "changes-requested", "released", "superseded"])(
    "status %s", (status) => {
      expect(code(run(e, envelope(e, { status })))).toBe("wrong-status");
    });
  it("a date before an earlier step, or malformed", () => {
    expect(code(run(e, signed(e), { major: true },
      back(e, approver(e), "2026-12-01")))).toBe("date-too-early");
    expect(code(run(e, signed(e), { major: true },
      back(e, approver(e), "soon")))).toBe("invalid-move");
  });
  it("the signer still returns an in-review document", () => {
    const env = envelope(e, { status: "in-review" });
    expect(code(run(e, env, { major: true }, back(e, signer(e)))))
      .toBe("ok");
  });
});
