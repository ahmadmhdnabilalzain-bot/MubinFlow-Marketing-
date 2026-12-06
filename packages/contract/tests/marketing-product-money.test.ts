import { describe } from "vitest";
import {
  MarketingCostTable,
  MarketingDefaultMix,
  MarketingExpectation,
  MarketingPeriodBudget,
} from "../src/marketing-product-money";
import {
  MarketingCharge,
  MarketingCostEntry,
  MarketingInvoice,
  MarketingPieceReservation,
  MarketingPlanApproval,
  MarketingProviderFunding,
  MarketingTopUp,
} from "../src/marketing-product-billing";
import { checkRecord } from "./marketing-product-fixture";

const ROW = { kind: "image", per: "piece", typicalCost: 1,
  asOf: "2026-12-01", source: "x" };

describe("period budget (rule 1)", () => {
  checkRecord("period-budget", MarketingPeriodBudget, [
    ["a negative content budget", "budgets.contentCreating", "-1.00"],
    ["a negative boosting budget", "budgets.boostingAndOthers", "-5.00"],
    ["a budget with no cents", "budgets.contentCreating", "1500"],
    ["a total field", "budgets.total", "2300.00", "budgets"],
    ["a missing boosting budget", "budgets.boostingAndOthers", undefined],
  ]);
});
describe("cost table", () => {
  checkRecord("cost-table", MarketingCostTable, [
    ["a cost with a decimal", "rows.0.typicalCost", 1.5],
    ["a negative cost", "rows.0.typicalCost", -1],
    ["a row with no date", "rows.0.asOf", undefined],
    ["a row with no source", "rows.0.source", undefined],
    ["two rows for one kind and unit", "rows", [ROW, ROW], "rows.1.kind"],
  ]);
});
describe("default mix", () => {
  checkRecord("default-mix", MarketingDefaultMix, [
    ["a zero weight", "weights.0.weight", 0],
    ["a weight with a decimal", "weights.0.weight", 1.5],
    ["a kind weighed twice", "weights.1.kind", "short-video", "weights"],
    ["a kind that does not exist", "weights.0.kind", "podcast"],
  ]);
});
describe("expectation", () => {
  checkRecord("expectation", MarketingExpectation, [
    ["a label that is not estimate", "label", "final"],
    ["a cost that is a float", "perKind.0.estimatedCost", 0.5],
    ["a multiplier of zero", "multiplier", "0"],
    ["a left-over that is a number", "left", 12.4],
    ["a kind left out without a reason", "leftOut.0.reason", undefined],
  ]);
});
describe("plan approval (rule 10)", () => {
  checkRecord("plan-approval", MarketingPlanApproval, [
    ["no documents", "documents", []],
    ["no budget allocation among them", "documents",
      [{ artifact: "content-calendar", version: 2 }], "documents"],
    ["a budget allocation with no version",
      "documents.0.version", undefined],
    ["approval by a client member", "approvedBy.role", "client-member"],
    ["no charge", "charge", undefined],
  ]);
});
describe("piece reservation (rule 2)", () => {
  checkRecord("piece-reservation", MarketingPieceReservation, [
    ["an actual cost past twice the estimate", "actualCost", 3600001],
    ["an estimate that is a float", "estimate", 1.5],
    ["a price that is a number", "reservedPrice", 19.84],
    ["no plan approval", "planApproval", undefined],
  ]);
});
describe("cost entry", () => {
  checkRecord("cost-entry", MarketingCostEntry, [
    ["a cost in dollars as a float", "cost", 0.25],
    ["a rate that is a float", "rate.rate", 3.67],
    ["a rate with no source", "rate.source", undefined],
    ["a source that is neither job nor run", "source.type", "guess"],
  ]);
});
describe("invoice (rule 9)", () => {
  const withTax = { number: "I-1", issuedOn: "2026-12-06",
    tax: { number: "TRN100", rate: "0.05" } };
  checkRecord("invoice", MarketingInvoice, [
    ["a tax line with no number", "tax", { rate: "0.05" }, "tax.number"],
    ["a tax line with no rate", "tax", { number: "T1" }, "tax.rate"],
    ["a tax rate of zero", "tax", { number: "T1", rate: "0" }, "tax.rate"],
  ]);
  checkRecord("invoice", MarketingInvoice, [
    ["a tax line with no rate (full)", "tax.rate", undefined],
    ["a tax line with no number (full)", "tax.number", undefined],
  ], withTax);
});
describe("charge (rule 9)", () => {
  checkRecord("charge", MarketingCharge, [
    ["an amount other than the content budget", "amount", "1499.00",
      "amount"],
    ["a top-up charge for another amount", "for",
      { kind: "top-up", topUp: "00000000-0000-4000-8000-000000000006",
        topUpAmount: "300.00" }, "amount"],
    ["no provider reference", "providerRef", undefined],
    ["a state that is not known", "state", "maybe"],
    ["a tax line with no rate", "invoice.tax",
      { number: "T1" }, "invoice.tax.rate"],
  ]);
});
describe("top-up", () => {
  checkRecord("top-up", MarketingTopUp, [
    ["an amount of zero", "amount", "0.00"],
    ["a negative amount", "amount", "-10.00"],
    ["no reason", "reason", undefined],
  ]);
});
describe("provider funding", () => {
  checkRecord("provider-funding", MarketingProviderFunding, [
    ["a balance below the estimate", "providers.0.mustHold", 1,
      "providers.0.mustHold"],
    ["a float estimate", "providers.0.estimated", 1.5],
    ["no providers", "providers", []],
  ]);
});
