import { describe, expect, it } from "vitest";
import { lintCopy } from "../src/lint";

const rules = async (t: string) =>
  (await lintCopy(t)).findings.map((f) => f.rule);

describe("a return figure after its noun", () => {
  it("is a finance claim in the usual Arabic order", async () => {
    for (const t of ["عائد ١٢٪ سنويا", "عائد سنوي 12%",
      "أرباح تصل إلى ٢٠٪", "وعائد يصل الى 8 %", "فائدة بنسبة ٥٪"]) {
      expect(await rules(t), t).toContain("claim-finance");
    }
  });
  it("leaves a discount alone", async () => {
    expect(await rules("خصم ٢٠٪ على كل المنتجات"))
      .not.toContain("claim-finance");
  });
});
