// Review (LEDGER 4vd): the ads form reads what an Arabic-speaking
// client types. A budget in Arabic-Indic digits is a budget.
import { describe, expect, it } from "vitest";
import {
  marketingAdsFormFields, parseMarketingAdsForm,
} from "../src/marketing-ads-form";

const form = (budget: string) => {
  const m = new Map<string, string[]>([["platform", ["meta"]],
    ["meta-page", ["yes"]],
    ["goal", ["awareness"]], ["emirate", ["dubai"]],
    ["language", ["english"]], ["budget", [budget]]]);
  return { get: (k: string) => m.get(k)?.[0],
    getAll: (k: string) => m.get(k) ?? [] };
};
const read = (b: string) => parseMarketingAdsForm(
  marketingAdsFormFields(form(b)));

describe("the ads form budget in the client's own digits", () => {
  it("reads Arabic-Indic digits with an Arabic thousands mark", () => {
    expect(read("٥٠٠٠")).toMatchObject({ ok: true,
      input: { monthlyAdBudgetAed: 5000 } });
    expect(read("٥٬٠٠٠")).toMatchObject({ ok: true,
      input: { monthlyAdBudgetAed: 5000 } });
  });
  it("still reads Western digits, and still refuses a fraction", () => {
    expect(read("5,000")).toMatchObject({ ok: true,
      input: { monthlyAdBudgetAed: 5000 } });
    expect(read("٥٫٥").ok).toBe(false);
    expect(read("12.5").ok).toBe(false);
  });
});
