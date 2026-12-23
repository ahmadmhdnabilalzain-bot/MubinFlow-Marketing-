import { describe, expect, it } from "vitest";
import { lintCopy } from "../src/lint";

const claims = async (t: string, proven: string[] = []) =>
  (await lintCopy(t, { proven })).findings
    .filter((f) => f.rule.startsWith("claim-"));

describe("Arabic figures in claims", () => {
  it("reads Arabic-Indic digits and the Arabic percent sign", async () => {
    for (const t of ["تخسر ٥ كيلو", "١٢٪ عائد", "۱۲٫۵٪ ربح",
      "آمن ١٠٠٪"]) {
      expect((await claims(t)).length, t).toBeGreaterThan(0);
    }
  });
});

describe("a proven phrase", () => {
  it("clears only a claim that lies wholly inside it", async () => {
    const t = "Enjoy our guaranteed returns today.";
    const all = await claims(t);
    expect(all.length).toBeGreaterThan(0);
    const word = all[0]!.words;
    const half = t.slice(0, all[0]!.index + word.length - 2);
    expect((await claims(t, [half])).length).toBe(all.length);
    expect((await claims(t, [t])).length).toBe(0);
  });
});
