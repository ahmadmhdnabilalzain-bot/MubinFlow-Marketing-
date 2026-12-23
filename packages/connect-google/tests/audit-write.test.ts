import { describe, expect, it } from "vitest";
import { mutateWhy } from "../src";

const ops = [{ campaignBudgetOperation: { create: {
  amountMicros: "900000000000" } } }];

describe("a limit that is not a sum", () => {
  it.each([Number.NaN, undefined, Number.POSITIVE_INFINITY, 0])(
    "%s lets no budget through", (dailyBudget) => {
      expect(mutateWhy(ops, { dailyBudget: dailyBudget as number,
        currency: "AED" })).not.toEqual([]);
    });
});
