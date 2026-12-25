// LEDGER 5dj: a chain record with an old package id stops the plan step
// with a reason; the runner is not thrown out of.
import { describe, expect, it } from "vitest";
import { makePlan } from "../src/make";
import type { BarsOutput, ChainInput, ChainSeams } from "../src/types";

describe("a chain record from before the new sizes", () => {
  it("stops the plan in words", async () => {
    const r = await makePlan({} as BarsOutput, ["a"],
      { pkg: "daily" } as unknown as ChainInput, {} as ChainSeams);
    expect(r).toMatchObject({ ok: false, step: "plan", reason:
      'the package "daily" is no longer sold: choose 12 or 24 pieces '
      + "a month" });
  });
});
