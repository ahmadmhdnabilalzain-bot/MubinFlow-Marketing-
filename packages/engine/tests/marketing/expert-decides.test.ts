import { MARKETING_ARABIC_REVIEWER } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { marketingApplyMove } from "../../src/marketing/status";
import { marketingExpertCover } from "../../src/marketing/standing-expert";
import type { MarketingExpertInput } from "../../src/marketing/standing-expert";
import {
  agent, envelope, facts, reviewed, signer, withApprover,
} from "./helpers";

const D = "2026-12-01";
const CID = "11111111-1111-4111-8111-111111111111";
const choice = (over: object = {}) => ({ id: CID,
  client: "test-client", chosenBy: { name: "Sara", role: "owner" },
  chosenAt: "2026-11-30T09:00:00Z", start: "2026-12-01",
  end: "2026-12-31", status: "active", ...over });

function base(over: Partial<MarketingExpertInput> = {}) {
  const e = reviewed();
  const rv = e.reviewers.map((by) => ({ by, verdict: "agree", date: D }));
  return { choice: choice(), client: "test-client", today: "2026-12-10",
    covers: "piece", major: false, required: [...e.reviewers],
    envelope: envelope(e, { status: "signed-off", reviews: rv,
      signOff: { by: signer(e), date: D } }),
    money: { stated: "500.00", committed: "100.00", adds: "50.00" },
    regulatedSector: false, claims: { regulated: false, needsProof: false },
    flags: [], viewerHolds: [], ...over } as MarketingExpertInput;
}
const code = (o: Partial<MarketingExpertInput>) => {
  const r = marketingExpertCover(base(o));
  return r.ok ? "ok" : r.code;
};

describe("the expert decides: limits", () => {
  it("stands inside every limit, with the choice it rests on", () => {
    const r = marketingExpertCover(base());
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.approval.proof).toContain(CID);
      expect(r.chain.map((s) => s.role)[0]).toBe("maker");
      expect(r.chain.at(-1)?.role).toBe("signer");
    }
  });
  it("refuses with a person when there is no live choice", () => {
    expect(code({ choice: undefined })).toBe("no-choice");
    expect(code({ choice: choice({ client: "other" }) as never }))
      .toBe("choice-wrong-client");
    expect(code({ choice: choice({ status: "ended",
      endedAt: "2026-12-05T09:00:00Z" }) as never })).toBe("choice-ended");
    expect(code({ today: "2027-01-01" })).toBe("choice-out-of-dates");
    expect(code({ today: "2026-11-30" })).toBe("choice-out-of-dates");
  });
  it("never goes past the stated budget, to the fils", () => {
    const m = (adds: string) => ({ stated: "500.00", committed: "450.00",
      adds });
    expect(code({ money: m("50.00") })).toBe("ok");
    expect(code({ money: m("50.01") })).toBe("over-budget");
    expect(code({ money: { ...m("1.00"), stated: "x" } }))
      .toBe("money-invalid");
  });
  it("never covers regulated or unproven claims, flags, holds", () => {
    expect(code({ regulatedSector: true })).toBe("regulated-sector");
    expect(code({ claims: { regulated: true, needsProof: false } }))
      .toBe("regulated-claim");
    expect(code({ claims: { regulated: false, needsProof: true } }))
      .toBe("needs-proof");
    expect(code({ flags: ["spend-above-a-limit"] })).toBe("flagged");
    expect(code({ viewerHolds: ["names-and-prices-said"] }))
      .toBe("viewer-holds");
    expect(code({ viewerHolds: ["q"], covers: "plan" })).toBe("ok");
  });
  it("needs the whole chain, every reviewer agreeing", () => {
    const e = reviewed();
    const env = base().envelope;
    expect(code({ envelope: { ...env, status: "in-review" } }))
      .toBe("not-signed-off");
    expect(code({ envelope: { ...env, reviews: [] } }))
      .toBe("chain-incomplete");
    const bad = env.reviews.map((r) => ({ ...r, verdict: "change" }));
    expect(code({ envelope: { ...env, reviews: bad as never } }))
      .toBe("review-asks-change");
    expect(e.reviewers.length).toBeGreaterThan(0);
  });
  it("a major document also needs its named approver", () => {
    const e = withApprover();
    const env = envelope(e, { status: "signed-off",
      signOff: { by: signer(e), date: D } });
    const i = base({ envelope: env, major: true, required: [] });
    expect(marketingExpertCover(i).ok).toBe(false);
    const done = { ...env, approval: { by: e.approval!.by, date: D } };
    const r = marketingExpertCover({ ...i, envelope: done as never });
    expect(r.ok && r.chain.at(-1)?.role).toBe("approver");
  });
});

describe("a signer cannot sign past a reviewer's change", () => {
  const e = reviewed();
  const rv = (verdict: string, by: string = e.reviewers[0]!) =>
    ({ by, verdict, date: D });
  const sign = (reviews: object[]) => marketingApplyMove(
    envelope(e, { status: "in-review", reviews }),
    { kind: "sign-off", by: signer(e), date: D }, facts(e));
  const all = (v: string) => e.reviewers.map((by) => rv(v, by));
  it("passes when every review agrees", () => {
    expect(sign(all("agree")).ok).toBe(true);
  });
  it("refuses on change or object", () => {
    for (const v of ["change", "object"]) {
      const r = sign(all(v));
      expect(r.ok ? "ok" : r.code).toBe("reviews-ask-change");
    }
  });
  it("refuses when one of many asks, the Arabic editor included", () => {
    const ed = agent(MARKETING_ARABIC_REVIEWER);
    const r = marketingApplyMove(
      envelope(e, { status: "in-review", reviews: [...all("agree"),
        rv("change", ed as string)] }),
      { kind: "sign-off", by: signer(e), date: D },
      facts(e, { carriesArabic: true }));
    expect(r.ok ? "ok" : r.code).toBe("reviews-ask-change");
  });
});
