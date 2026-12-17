import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MarketingCharge,
  MarketingInvoice,
  MarketingPlanApproval,
  MarketingProviderFunding,
  MarketingTopUp,
} from "../src/marketing-product-billing";
import { withPath } from "./marketing-fixture";
import { checkRecord, issuePath, product } from "./marketing-product-fixture";

const OP = { userId: "u-op-1", name: "Olu", role: "operator" };
const TAX = { number: "TRN100", rate: "5", amount: "75.00" };

describe("plan approval (rule 10)", () => {
  checkRecord("plan-approval", MarketingPlanApproval, [
    ["no documents", "documents", []],
    ["no budget allocation among them", "documents",
      [{ artifact: "content-calendar", version: 2 }], "documents"],
    ["a budget allocation with no version",
      "documents.0.version", undefined],
    ["approval by a client member", "approvedBy.role", "client-member"],
    ["approval by the operator", "approvedBy.role", "operator"],
    ["no charge", "charge", undefined],
    ["a charge that is not an id", "charge", "c1"],
    ["a content budget that is negative", "budgets.contentCreating",
      "-1.00"],
  ]);
  checkRecord("plan-approval-boost-only", MarketingPlanApproval, [
    ["a charge on a plan with no content budget", "charge",
      "00000000-0000-4000-8000-000000000002"],
    ["a content budget above zero and no charge", "budgets.contentCreating",
      "1.00", "charge"],
    ["no documents", "documents", []],
    ["no budget allocation among them", "documents",
      [{ artifact: "content-calendar", version: 2 }], "documents"],
    ["approval by a client member", "approvedBy.role", "client-member"],
  ]);
  it("accepts a plan with a zero content budget and no charge", () => {
    const p = product("plan-approval-boost-only");
    expect(p.charge).toBeUndefined();
    expect(p.budgets.contentCreating).toBe("0.00");
    expect(issuePath(MarketingPlanApproval, p)).toBe(null);
  });
  it("accepts a plan with a content budget and its charge", () => {
    const p = product("plan-approval");
    expect(Number(p.budgets.contentCreating)).toBeGreaterThan(0);
    expect(issuePath(MarketingPlanApproval, p)).toBe(null);
  });
  it("accepts a zero boosting budget when the content budget is paid", () => {
    const p = withPath(product("plan-approval"),
      "budgets.boostingAndOthers", "0.00");
    expect(issuePath(MarketingPlanApproval, p)).toBe(null);
  });
});
describe("invoice (rule 9)", () => {
  checkRecord("invoice", MarketingInvoice, [
    ["a gross that is not the net", "gross", "1600.00"],
    ["no net", "net", undefined],
    ["a tax line with no number", "tax", { rate: "5", amount: "75.00" },
      "tax.number"],
    ["a tax line with no rate", "tax", { number: "T1", amount: "75.00" },
      "tax.rate"],
    ["a tax line with no amount", "tax", { number: "T1", rate: "5" },
      "tax.amount"],
    ["a tax rate above 100", "tax", { ...TAX, rate: "101" }, "tax.rate"],
  ]);
  const taxed = { ...product("invoice"), tax: TAX, gross: "1575.00" };
  it("accepts an invoice whose net, tax and gross agree", () => {
    expect(issuePath(MarketingInvoice, taxed)).toBe(null);
  });
  it("accepts a tax rate of zero and of 100", () => {
    const t = (rate: string) => ({ ...taxed, tax: { ...TAX, rate,
      amount: rate === "0" ? "0.00" : "1500.00" },
      gross: rate === "0" ? "1500.00" : "3000.00" });
    expect(issuePath(MarketingInvoice, t("0"))).toBe(null);
    expect(issuePath(MarketingInvoice, t("100"))).toBe(null);
  });
  it("rejects a tax amount that does not follow from the rate", () => {
    const bad = { ...taxed, tax: { ...TAX, amount: "90.00" },
      gross: "1590.00" };
    expect(issuePath(MarketingInvoice, bad)).toBe("tax.amount");
  });
  it("rejects net plus tax that is not the gross", () => {
    expect(issuePath(MarketingInvoice, { ...taxed, gross: "1500.00" }))
      .toBe("gross");
  });
});
describe("charge (rule 9)", () => {
  checkRecord("charge", MarketingCharge, [
    ["an amount other than the content budget", "amount", "1499.00",
      "amount"],
    ["an amount of zero", "amount", "0.00"],
    ["a top-up charge for another amount", "for",
      { kind: "top-up", topUp: "00000000-0000-4000-8000-000000000006",
        topUpAmount: "300.00" }, "amount"],
    ["no provider reference", "providerRef", undefined],
    ["a state that is not known", "state", "paid"],
    ["an invoice on a charge that is pending", "state", "pending",
      "invoice"],
    ["an invoice on a failed charge", "state", "failed", "invoice"],
    ["an invoice for another amount", "invoice.gross", "1400.00",
      "invoice.gross"],
    ["a refunded charge with no refund", "state", "refunded", "refunds"],
    ["a partial refund on a charge marked refunded", "state", "refunded",
      "refunds"],
  ]);
  const refund = (amount: string, more = {}) => ({ amount,
    at: "2026-12-07T09:00:00Z", by: OP, reason: "Service ended",
    creditNote: "CN-2026-1", ...more });
  const withRefunds = (state: string, ...rs: object[]) =>
    withPath(withPath(product("charge"), "state", state), "refunds", rs);
  it("accepts a partial refund on a paid charge", () => {
    expect(issuePath(MarketingCharge,
      withRefunds("succeeded", refund("100.00")))).toBe(null);
  });
  it("accepts refunds that add up to the charge, marked refunded", () => {
    expect(issuePath(MarketingCharge, withRefunds("refunded",
      refund("1000.00"), refund("500.00")))).toBe(null);
  });
  it("rejects refunds that add up to the charge but are not marked", () => {
    expect(issuePath(MarketingCharge, withRefunds("succeeded",
      refund("1000.00"), refund("500.00")))).toBe("refunds");
  });
  it("rejects refunds that together pass the charge", () => {
    expect(issuePath(MarketingCharge, withRefunds("succeeded",
      refund("1000.00"), refund("500.01")))).toBe("refunds");
  });
  it.each([
    ["a refund by the client owner", { by: { ...OP, role: "client-owner" } },
      "refunds.0.by.role"],
    ["a refund above the charge", { amount: "1500.01" }, "refunds"],
    ["a refund of zero", { amount: "0.00" }, "refunds.0.amount"],
    ["a refund with no credit note", { creditNote: undefined },
      "refunds.0.creditNote"],
    ["a refund with no reason", { reason: undefined },
      "refunds.0.reason"],
    ["a refund with a card number in its reason",
      { reason: "card 4111 1111 1111 1111" }, "refunds.0.reason"],
    ["a refund with no time", { at: undefined }, "refunds.0.at"],
  ])("rejects %s", (_n, more, at) => {
    expect(issuePath(MarketingCharge,
      withRefunds("succeeded", refund("100.00", more)))).toBe(at);
  });
  it("rejects a refund on a pending charge", () => {
    expect(issuePath(MarketingCharge, withPath(withRefunds("pending",
      refund("100.00")), "invoice", undefined))).toBe("state");
  });
});
describe("boosting money is never charged (4d)", () => {
  const plan = () => product("plan-approval");
  it("refuses a plan charge for the boosting budget", () => {
    const boost = plan().budgets.boostingAndOthers;
    expect(Number(boost)).toBeGreaterThan(0);
    const c = withPath(withPath(product("charge"), "amount", boost),
      "for.contentCreatingBudget", plan().budgets.contentCreating);
    expect(issuePath(MarketingCharge, c)).toBe("amount");
  });
  it("refuses a charge whose reason is ad spend", () => {
    for (const kind of ["boosting", "ad-spend", "boost"]) {
      const c = withPath(product("charge"), "for",
        { kind, amount: "100.00" });
      expect(MarketingCharge.safeParse(c).success).toBe(false);
    }
  });
  it("charges only for a plan, a top-up or a service order", () => {
    const kinds = ["plan", "top-up", "service"];
    const src = readFileSync(join(__dirname, "../src/" +
      "marketing-product-billing.ts"), "utf8");
    const block = /const ChargeFor[\s\S]*?\]\);/.exec(src)![0];
    expect([...block.matchAll(/z\.literal\("([a-z-]+)"\)/g)]
      .map((m) => m[1])).toEqual(kinds);
  });
});
describe("top-up", () => {
  checkRecord("top-up", MarketingTopUp, [
    ["an amount of zero", "amount", "0.00"],
    ["a negative amount", "amount", "-10.00"],
    ["no reason", "reason", undefined],
    ["a request by a client member", "requestedBy.role", "client-member"],
    ["a request by the operator", "requestedBy.role", "operator"],
  ]);
});
describe("provider funding", () => {
  checkRecord("provider-funding", MarketingProviderFunding, [
    ["a balance below estimate plus room", "providers.0.mustHold",
      5999999, "providers.0.mustHold"],
    ["a balance equal to the estimate only", "providers.0.mustHold",
      4000000, "providers.0.mustHold"],
    ["a float estimate", "providers.0.estimated", 1.5],
    ["no providers", "providers", []],
    ["a label that is not advice", "label", "order"],
    ["a provider twice", "providers",
      [{ provider: "higgsfield", estimated: 1, secondAttemptRoom: 1,
        mustHold: 2 }, { provider: "higgsfield", estimated: 1,
        secondAttemptRoom: 1, mustHold: 2 }], "providers.1.provider"],
  ]);
});
