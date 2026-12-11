import { describe, expect, it } from "vitest";
import { lintCopy } from "../src/index";
import { rules, words } from "./helpers";

describe("whole-text signs", () => {
  it("dash in short copy, not in long copy", async () => {
    const s = await lintCopy("Fresh bread — baked daily.");
    expect(words(s.findings, "ai-tell-7")).toEqual(["—"]);
    const filler = Array.from({ length: 200 }, (_, i) => `w${i}`).join(" ");
    const l = await lintCopy(`${filler} one — two ${filler}`);
    expect(rules(l.findings)).not.toContain("ai-tell-7");
  });
  it("emoji before each line and hashtag block", async () => {
    const e = await lintCopy("🍞 Fresh loaves\n🥐 Warm croissants\n"
      + "☕ Strong coffee\n");
    expect(rules(e.findings)).toContain("ai-tell-6-format");
    const h = await lintCopy("New menu. #a #b #c #d #e");
    expect(words(h.findings, "ai-tell-6-format")).toEqual(["#a"]);
  });
  it("four sentences of one length, and stiff openers", async () => {
    const t = "We bake the bread each day. We pack the boxes each "
      + "morning. We ship the orders each noon. We close the shop "
      + "each night.";
    const r = await lintCopy(t);
    expect(rules(r.findings)).toContain("ai-tell-7");
    const a = await lintCopy("إن المخبز مفتوح. حيث الخبز طازج. "
      + "إن السعر مناسب.");
    expect(rules(a.findings)).toContain("ai-tell-7");
  });
});

describe("verdict thresholds", () => {
  it("one sign in a long caption is fix and pass", async () => {
    const body = Array.from({ length: 12 }, (_, i) =>
      `Line ${i} has a different length${" more".repeat(i % 4)}.`)
      .join("\n");
    const r = await lintCopy(`${body}\nThe fix is a testament to care.`,
      { kind: "body" });
    expect(r.verdict.result).toBe("fix_and_pass");
    expect(r.pass).toBe(true);
  });
  it("any sign in a headline fails", async () => {
    const r = await lintCopy("A seamless way to shop",
      { kind: "headline" });
    expect(r.verdict.result).toBe("fail");
    expect(r.verdict.reasons).toContain("a sign in a headline");
  });
  it("three families fail", async () => {
    const t = "Fresh bread daily.\nThe result? Joy.\n"
      + "A pivotal moment. Say goodbye to hunger. Plenty of other "
      + "words follow here so density stays low across the text, and "
      + "this sentence is long enough to keep the ratio down for sure, "
      + "with more words again and again until the count is high.";
    const r = await lintCopy(t, { kind: "body" });
    expect(r.verdict.families.length).toBeGreaterThanOrEqual(3);
    expect(r.verdict.reasons).toContain("signs from 3 or more families");
  });
});

describe("markdown", () => {
  it("lints headings and list items", async () => {
    const r = await lintCopy("# The best café\n\n- Fully certified\n",
      { format: "markdown" });
    expect(words(r.findings, "claim-superlative")).toEqual(["best"]);
    expect(words(r.findings, "claim-compliance")).toEqual(["certified"]);
  });
});
