import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { MARKETING_ARTIFACTS } from "@payroll/contract";
import { marketingNextSteps } from "../../src/marketing/lifecycle";
import { marketingServiceOf } from "../../src/marketing";

const ED = "arabic-editor";
const rows = MARKETING_ARTIFACTS.filter((a) => a.signOff !== null
  && a.inProduct && a.reviewers.length > 0);
const facts = (artifact: string) => ({ client: "demo-bakery",
  period: "2026-12-01-31d", today: "2026-12-06", level: 2 as const,
  scope: [marketingServiceOf(artifact as never)] as never[],
  major: false, conditions: [] as string[],
  paidAdvertising: "allowed" as const,
  // The host asks for every reviewer; the editor only with Arabic.
  requiredReviewers: MARKETING_ARTIFACTS.flatMap((a) => a.reviewers) as
    never[] });
const doc = (artifact: string, o: object) => ({ artifact: artifact as never,
  version: 1, status: "in-review" as const, clientApproved: false, ...o });
const reviewers = (artifact: string, o: object) => {
  const r = marketingNextSteps([doc(artifact, o)], facts(artifact));
  return r.ok ? r.steps.filter((s) => s.kind === "review"
    && s.artifact === artifact).map((s) => s.by) : [];
};

describe("the Arabic editor's review step", () => {
  const row = rows.find((a) => a.reviewers.includes(ED as never)
    && a.producer !== ED)!;
  const plain = rows.find((a) => !a.reviewers.includes(ED as never))!;
  it("is offered on a version that carries Arabic", () => {
    expect(reviewers(row.id, { carriesArabic: true })).toContain(ED);
  });
  it("is never offered where the row does not list the editor", () => {
    expect(reviewers(plain.id, { carriesArabic: true })).not.toContain(ED);
  });
  it("is not offered when there is no Arabic", () => {
    expect(reviewers(row.id, { carriesArabic: false })).not.toContain(ED);
    expect(reviewers(row.id, {})).not.toContain(ED);
  });
  it("is done with once the editor has reviewed", () => {
    const r = marketingNextSteps([doc(row.id, { carriesArabic: true,
      reviewedBy: [...row.reviewers, ED] })], facts(row.id));
    const own = r.ok ? r.steps.filter((s) => s.artifact === row.id) : [];
    expect(own.map((s) => s.kind)).toEqual(["sign-off"]);
  });
  it("holds for every row: Arabic and the row's listing, both", () => {
    fc.assert(fc.property(fc.constantFrom(...rows), fc.boolean(),
      (a, arabic) => {
        const by = reviewers(a.id, { carriesArabic: arabic });
        const listed = a.reviewers.includes(ED as never)
          && a.producer !== ED;
        expect(by.includes(ED as never)).toBe(arabic && listed);
      }));
  });
});
