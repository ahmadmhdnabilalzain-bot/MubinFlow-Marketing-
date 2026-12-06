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
  ]);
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
    ["a refunded charge with no refund", "state", "refunded", "refund"],
    ["a refund on a charge not refunded", "refund",
      { amount: "10.00", at: "2026-12-07T09:00:00Z", by: OP, reason: "x",
        creditNote: "CN-1" }, "refund"],
  ]);
  const refunded = () => withPath(withPath(product("charge"), "state",
    "refunded"), "refund", { amount: "1500.00",
    at: "2026-12-07T09:00:00Z", by: OP, reason: "Service ended",
    creditNote: "CN-2026-1" });
  it("accepts a refunded charge that carries its refund", () => {
    expect(issuePath(MarketingCharge, refunded())).toBe(null);
  });
  it.each([
    ["a refund by the client owner", "refund.by.role", "client-owner"],
    ["a refund above the charge", "refund.amount", "1500.01"],
    ["a refund of zero", "refund.amount", "0.00"],
    ["a refund with no credit note", "refund.creditNote", undefined],
    ["a refund with no reason", "refund.reason", undefined],
    ["a refund with no time", "refund.at", undefined],
  ])("rejects %s", (_n, path, value) => {
    expect(issuePath(MarketingCharge, withPath(refunded(), path, value)))
      .toBe(path);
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
