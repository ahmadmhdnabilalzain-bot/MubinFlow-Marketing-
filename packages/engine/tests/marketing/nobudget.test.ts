import { describe, expect, it } from "vitest";
import {
  MARKETING_NOT_BOUGHT, MARKETING_NO_BUDGET, marketingScope,
} from "../../src/marketing/scope";
import { scopeInput } from "./e4-kit";

function scopeOf(input: Parameters<typeof marketingScope>[0]) {
  const r = marketingScope(input);
  if (!r.ok) throw new Error(r.message);
  return r.scope;
}

describe("a period with no budget entered", () => {
  const input = () => {
    const { budgets: _b, ...rest } = scopeInput();
    return rest;
  };
  it("puts only `always` in scope", () => {
    const s = scopeOf(input());
    expect(s.inScope).toEqual(["always"]);
  });
  it("gives every service that needs money the one reason", () => {
    const s = scopeOf(input());
    const reasons = new Set(s.out.map((o) => o.reason));
    expect(reasons.has(MARKETING_NO_BUDGET)).toBe(true);
    for (const o of s.out) {
      expect([MARKETING_NO_BUDGET, MARKETING_NOT_BOUGHT,
        "The product does not offer this service yet.",
        "The agency's own work: no client has it."]).toContain(o.reason);
    }
  });
  it("is not a budget of zero", () => {
    const zero = scopeOf(scopeInput({ budgets: {
      contentCreating: "0.00", boostingAndOthers: "0.00" } }));
    const none = scopeOf(input());
    expect(zero.out.map((o) => o.reason))
      .not.toEqual(none.out.map((o) => o.reason));
  });
});
