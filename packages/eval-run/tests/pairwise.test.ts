import { beforeAll, describe, expect, it } from "vitest";
import {
  bandOf, pairReport, plain, runPairwise, settlePair, tally,
} from "../src";
import type { Judged } from "../src/pairwise-judge";
import { madeUpRoot, says, scripted, warm } from "./kit";

const root = madeUpRoot();
beforeAll(() => warm(root), 60000);
const J = (pick: "A" | "B" | "tie", margin: 1 | 2 | 3 = 2): Judged => ({
  ok: true, model: "m", costMicros: 1, seconds: 0,
  verdict: { pick, margin, reason: `chose ${pick}` } });

describe("settling two orders", () => {
  it("counts a win only when both orders agree", () => {
    // order one: pack is A; order two: pack is B.
    expect(settlePair(J("A", 3), J("B", 2))).toMatchObject({
      winner: "pack", weight: 2, agreed: true });
    expect(settlePair(J("B", 1), J("A", 3))).toMatchObject({
      winner: "bare", weight: 1 });
  });
  it("makes a tie where the orders disagree (position bias)", () => {
    const s = settlePair(J("A"), J("A"));
    expect(s).toMatchObject({ winner: "tie", weight: 0, agreed: false });
  });
  it("makes a tie where either judging failed or called a tie", () => {
    const failed: Judged = { ok: false, error: "x", model: "m",
      costMicros: 0, seconds: 0 };
    expect(settlePair(J("A"), failed).winner).toBe("tie");
    expect(settlePair(J("tie", 1), J("tie", 1)))
      .toMatchObject({ winner: "tie", agreed: true });
  });
});

describe("style control", () => {
  it("reduces markdown to plain text", () => {
    expect(plain("# Title\n\n- **one**\n- two\n\n\n\n`x`"))
      .toBe("Title\none\ntwo\n\nx");
  });
  it("trims the longer to the band at a block edge and keeps lengths",
    () => {
      const long = Array.from({ length: 10 }, () => "aa bb cc dd")
        .join("\n\n");
      const b = bandOf("one two three four five six seven eight",
        long, 1.25);
      expect(b.lenA).toBe(8);
      expect(b.lenB).toBe(40);
      expect(b.shownB).toBeLessThanOrEqual(10);
      expect(b.trimmed).toBe(true);
    });
  it("leaves outputs already in band alone", () => {
    const b = bandOf("a b c d", "a b c d e", 1.25);
    expect(b.trimmed).toBe(false);
    expect(b.shownB).toBe(5);
  });
});

/** A judge that always prefers the output holding `mark`. */
function prefers(mark: string) {
  return scripted(async (r) => {
    const a = /\[A\]\n\n([\s\S]*?)\n\n\[END A\]/.exec(r.first)?.[1] ?? "";
    await r.dispatch("submit_verdict", { pick: a.includes(mark)
      ? "A" : "B", margin: 3, reason: `the one with ${mark}` });
  });
}

describe("the pairwise run", () => {
  const go = (pack: string, bare: string, j: ReturnType<typeof scripted>,
    extra = {}) => runPairwise({ root, pack: "copywriter",
    packSession: says(pack), bareSession: says(bare), judgeSession: j,
    ...extra });
  it("gives the pack a win when it is preferred in both orders",
    async () => {
      const f = await go("PACKED text", "plain text", prefers("PACKED"));
      expect(f.runs).toHaveLength(2);
      expect(tally(f)).toMatchObject({ win: 2, tie: 0, loss: 0,
        weighted: 6 });
      expect(f.runs[0]!.judged).toHaveLength(2);
    });
  it("counts a loss, and a tie for a judge that only favours A",
    async () => {
      const lose = await go("PACKED", "bare", prefers("bare"));
      expect(tally(lose).loss).toBe(2);
      const pos = await go("PACKED", "bare", scripted(async (r) => {
        await r.dispatch("submit_verdict", { pick: "A", margin: 3,
          reason: "first" });
      }));
      expect(tally(pos)).toMatchObject({ win: 0, loss: 0, tie: 2 });
    });
  it("runs a scenario n times, within the call ceiling", async () => {
    const f = await go("PACKED", "bare", prefers("PACKED"),
      { only: ["1"], n: 3 });
    expect(f.runs).toHaveLength(3);
    const g = await go("PACKED", "bare", prefers("PACKED"),
      { only: ["1"], n: 3, maxCalls: 8 });
    expect(g.runs).toHaveLength(2);
    expect(g.stopped).toContain("8 calls");
  });
  it("shows the judge nothing of who made which, and no tools",
    async () => {
      const j = prefers("PACKED");
      await go("PACKED", "plain words", j, { only: ["1"] });
      const q = j.seen[0]!;
      expect(q.tools.map((t) => t.name)).toEqual(["submit_verdict"]);
      expect(q.first + q.system).not.toMatch(
        /\bbare\b|with the pack|copywriter|sonnet|opus/i);
    });
  it("records length and reports reasons, with length bias", async () => {
    const long = `PACKED ${"word ".repeat(60)}`;
    const f = await go(long, "bare short text here", prefers("PACKED"),
      { only: ["1"] });
    const run = f.runs[0]!;
    expect(run.band.lenA).toBe(61);
    expect(run.band.lenB).toBe(4);
    expect(run.band.trimmed).toBe(true);
    const md = pairReport(f);
    expect(md).toContain("| 1 | 0 | 0 | 3 |");
    expect(md).toContain("the one with PACKED");
    expect(md).toContain("Words: pack 61, bare 4");
    expect(md).toContain("1 of 1 decided went to the longer");
  });
  it("keeps words and marks and flags a win by the longer answer",
    async () => {
      const long = `PACKED **bold** ${"word ".repeat(60)}`;
      const f = await go(long, "bare short text here",
        prefers("PACKED"), { only: ["1"] });
      const run = f.runs[0]!;
      expect(run.packShape).toMatchObject({ words: 62, marks: 1 });
      expect(run.bareShape).toMatchObject({ words: 4, marks: 0 });
      const md = pairReport(f);
      expect(md).toContain("Length: Pack: 62 words, 1.6 marks per 100");
      expect(md).toContain("bare: 4 words");
      expect(md).toContain("Flag: the win went to the longer answer");
    });
  it("does not flag a win by the shorter answer", async () => {
    const f = await go("PACKED short", `bare ${"word ".repeat(60)}`,
      prefers("PACKED"), { only: ["1"] });
    expect(pairReport(f)).not.toContain("Flag:");
  });
  it("still reads an old pair file with no shapes", () => {
    const old = JSON.parse(JSON.stringify({
      format: "marketing-pairwise-result/1", pack: "p", at: "t", n: 1,
      agentModel: "m", judgeModel: "j", ratio: 1.25,
      runs: [{ scenario: 1, run: 1, judged: [],
        band: { a: "x", b: "y", lenA: 60, lenB: 40, shownA: 50,
          shownB: 40, trimmed: true },
        settled: { winner: "pack", weight: 2, reasons: ["r"],
          agreed: true } }] }));
    const md = pairReport(old);
    expect(md).toContain("Length: Pack: 60 words; bare: 40 words.");
    expect(md).toContain("Flag: the win went to the longer answer");
    expect(md).not.toContain("marks");
  });
  it("calls a run with no output a tie, never a win", async () => {
    const f = await go("", "bare", prefers("bare"), { only: ["1"] });
    expect(f.runs[0]!.failed).toContain("pack run");
    expect(tally(f)).toMatchObject({ tie: 1, win: 0 });
  });
});
