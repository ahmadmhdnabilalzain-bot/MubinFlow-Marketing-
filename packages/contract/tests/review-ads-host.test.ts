// Review of the ads order form (w-review, ads-host).
import { describe, expect, it } from "vitest";
import {
  marketingAdsFormFields, parseMarketingAdsForm,
} from "@payroll/contract";

const fields = (budget: string) => {
  const d: Record<string, string[]> = { platform: ["meta"],
    "meta-page": ["yes"], goal: ["awareness"],
    emirate: ["dubai"], language: ["english"], budget: [budget], tier: [] };
  return marketingAdsFormFields({ get: (k) => d[k]?.[0],
    getAll: (k) => d[k] ?? [] });
};
const budgetOf = (t: string) => {
  const r = parseMarketingAdsForm(fields(t));
  return r.ok ? r.input.monthlyAdBudgetAed : r.why;
};

describe("the budget typed in Arabic numerals", () => {
  it("reads Arabic-Indic digits as the same whole dirhams", () => {
    expect(budgetOf("٥٠٠٠")).toBe(5000);
    expect(budgetOf("۵۰۰۰")).toBe(5000);
  });
  it("reads an Arabic thousands mark and a comma alike", () => {
    expect(budgetOf("٦٬٠٠٠")).toBe(6000);
    expect(budgetOf("6,000")).toBe(6000);
  });
  it("still refuses a budget that is not whole", () => {
    expect(typeof budgetOf("٥٠٠٠.٥")).toBe("string");
    expect(typeof budgetOf("0")).toBe("string");
    expect(typeof budgetOf("-٥")).toBe("string");
  });
});
