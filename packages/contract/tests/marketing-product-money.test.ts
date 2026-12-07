import { describe } from "vitest";
import {
  MarketingCostTable,
  MarketingDefaultMix,
  MarketingExpectation,
  MarketingPeriodBudget,
} from "../src/marketing-product-money";
import { checkRecord } from "./marketing-product-fixture";

const PART = { part: "generation", micros: 1, basis: "price-table",
  asOf: "2026-12-01", source: "x", attempts: 2 };
const ROW = { kind: "image", craft: "single-picture", per: "piece",
  defaultLength: 1, typicalCost: 1, asOf: "2026-12-01", source: "x",
  parts: [PART] };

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
    ["two rows for one kind", "rows", [ROW, ROW], "rows.1.kind"],
    ["a row with no grade of craft", "rows.0.craft", undefined],
    ["a row with no parts", "rows.0.parts", []],
    ["a part with no source", "rows.0.parts.0.source", undefined],
    ["a part with no date", "rows.0.parts.0.asOf", undefined],
    ["a cost that is not its parts' sum", "rows.0.typicalCost", 5],
    ["the agents' work read from a price table", "rows.0.parts.3.basis",
      "price-table", "rows.0.parts.3.basis"],
    ["a measure with no runs named", "rows.0.parts.3.basis",
      "measured", "rows.0.parts.3.basis"],
    ["a part named twice", "rows.0.parts.1.part", "generation",
      "rows.0.parts"],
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
