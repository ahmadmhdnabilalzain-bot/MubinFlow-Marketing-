// LEDGER 4me: the client message groups that wait for the (held) paid
// gate are ready to judge: the free half of the gate finds nothing in
// them. A planted fault shows the free half would catch one.
import { describe, expect, it } from "vitest";
import {
  marketingClientArabicLines,
} from "../../contract/src/marketing-client-arabic";
import { marketingEngineFaults } from "../src/engine-checks";

const READY = ["order", "refusal", "rounds", "zip", "live", "hosting",
  "outside", "delay"];

describe("client message groups ready to judge", () => {
  it.each(READY)("%s: the free checks find nothing", (g) => {
    const lines = marketingClientArabicLines(g);
    expect(lines.length).toBeGreaterThan(0);
    expect(marketingEngineFaults(lines)).toEqual([]);
  });
  it("catches a spoken word, a lost term and a Latin comma", () => {
    const [first] = marketingClientArabicLines("order");
    const bad = [
      { ...first!, ar: "هذا مو لكم" },
      { id: "x", ar: "هذه رسالة", en: "Pay in AED" },
      { id: "y", ar: "رسالة, ثانية" },
    ];
    const f = marketingEngineFaults(bad);
    expect(f.map((x) => x.line).sort()).toEqual(
      expect.arrayContaining([first!.id, "x", "y"]));
  });
});
