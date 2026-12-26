// A manager deciding between two agents decides on the ruling model
// (LEDGER 5dh), also a manager who otherwise runs on another; every
// other call keeps its own.
import { describe, expect, it } from "vitest";
import runtime from "../../../org/runtime.json";
import { marketingAsRuling, marketingModelNow } from "../src/ruling";

const models = runtime.models as Record<string, string>;
const MANAGERS = ["managing-director", "account-manager",
  "operations-manager", "performance-lead", "creative-director"];

describe("the model a manager rules on", () => {
  it("is the one ruling row, for each manager seat", async () => {
    for (const seat of MANAGERS) {
      const own = models[seat]!;
      const got = await marketingAsRuling(async () => {
        await Promise.resolve();
        return marketingModelNow(own);
      });
      expect(got, seat).toBe(runtime.rulingModel);
      expect(marketingModelNow(own), seat).toBe(own);
    }
  });

  it("does not reach a call made beside the ruling", async () => {
    const [ruling, other] = await Promise.all([
      marketingAsRuling(async () => marketingModelNow("a")),
      (async () => marketingModelNow("b"))()]);
    expect([ruling, other]).toEqual([runtime.rulingModel, "b"]);
  });
});
