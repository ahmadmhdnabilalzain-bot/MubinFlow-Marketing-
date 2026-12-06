import { describe, expect, it } from "vitest";
import { MARKETING_RULES } from "@payroll/contract";
import {
  MARKETING_MAJOR_REASONS,
  marketingIsMajor,
} from "../../src/marketing/status";

const none = { firstStrategy: false, changesPositioning: false,
  budgetChange: 0, regulatedSector: false, largestAccount: false };

describe("marketingIsMajor", () => {
  it("is not major when none of the five reasons holds", () => {
    expect(marketingIsMajor(none)).toBe(false);
    expect(marketingIsMajor({ ...none, budgetChange: 0.24 })).toBe(false);
  });
  it.each([
    ["first strategy", { firstStrategy: true }],
    ["positioning", { changesPositioning: true }],
    ["budget up a quarter", { budgetChange: 0.25 }],
    ["budget down a quarter", { budgetChange: -0.25 }],
    ["regulated sector", { regulatedSector: true }],
    ["largest account", { largestAccount: true }],
  ])("is major for %s", (_n, patch) => {
    expect(marketingIsMajor({ ...none, ...patch })).toBe(true);
  });
  it("is written for exactly the five reasons the data lists", () => {
    expect(MARKETING_RULES.majorStrategy.any).toHaveLength(5);
    expect(MARKETING_MAJOR_REASONS).toBe(5);
  });
});
