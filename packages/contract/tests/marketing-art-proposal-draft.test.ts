import { describe, expect, it } from "vitest";
import {
  MarketingProposalDraft,
} from "../src/marketing-art-proposal-draft";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("proposal-draft");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingProposalDraft, withPath(good, p, v));

describe("proposal-draft", () => {
  it("accepts a scope-only draft", () => {
    const r = MarketingProposalDraft.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it("carries no fee section and no value check", () => {
    const keys = Object.keys(good.body);
    expect(keys).not.toContain("feesAndBilling");
    expect(keys).not.toContain("terms");
    expect(Object.keys(good.body.situation)).not.toContain("valueCheck");
  });
  it("rejects a fee section added to the draft", () => {
    const r = MarketingProposalDraft.safeParse(withPath(good,
      "body.feesAndBilling", { feeModel: "retainer" }));
    expect(r.success).toBe(false);
  });
  it("rejects a price on the diagnostic", () => {
    expect(path("body.scopeOfWork.diagnostic.fee", "12000.00"))
      .toContain("body.scopeOfWork.diagnostic");
  });
  it("rejects an envelope that names the costed proposal", () => {
    expect(path("envelope.artifact", "proposal"))
      .toBe("envelope.artifact");
  });
  it("rejects no deliverables", () => {
    expect(path("body.scopeOfWork.deliverables", []))
      .toBe("body.scopeOfWork.deliverables");
  });
});
