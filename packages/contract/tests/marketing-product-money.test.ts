import { describe } from "vitest";
import {
  MarketingCostTable,
  MarketingDefaultMix,
  MarketingExpectation,
  MarketingPeriodBudget,
} from "../src/marketing-product-money";
import { checkRecord } from "./marketing-product-fixture";

const ROW = { kind: "image", per: "piece", defaultLength: 1,
  typicalCost: 1, asOf: "2026-12-01", source: "x" };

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
    ["a row with no default length", "rows.0.defaultLength", undefined],
    ["a default length of zero", "rows.0.defaultLength", 0],
    ["a default length with a decimal", "rows.0.defaultLength", 7.5],
    ["a negative default length", "rows.0.defaultLength", -15],
    ["a default length in words", "rows.0.defaultLength", "fifteen"],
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
