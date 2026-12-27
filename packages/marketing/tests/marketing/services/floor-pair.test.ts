// The effect pair judge (LEDGER 4nh): a live effect beside a rival's
// nearest piece, judged blind, compared in code by the contract.
import { describe, expect, it } from "vitest";
import { marketingTalkMemory } from "@payroll/engine/marketing";
import {
  MARKETING_EFFECT_POINTS, marketingEffectPairJudge,
  marketingEffectPairParse, marketingEffectPairTask, marketingWrapLines,
  type MarketingEffectPairDeps,
} from "../../../src/marketing/services/floor-pair";

const png = (s: string) => ({ name: `${s}.png`,
  bytes: new Uint8Array([1, 2, 3]) });
const score = (n: number, reason = "a reason") => ({ colour: n, layout: n,
  imagery: n, motion: n, originality: n, reason });
/** A judge that gives ours `o` and the rival `r`, whichever letter each
 * was shown under (the order is fixed by `ours`). */
function deps(o: number, r: number, oursFirst = true, calls: unknown[] = []):
  MarketingEffectPairDeps {
  return { now: () => "2026-12-17T10:00:00Z",
    shuffle: <T,>(x: T[]) => (oursFirst ? x : [...x].reverse()),
    judge: async (i) => {
      calls.push(i);
      const [a, b] = oursFirst ? [o, r] : [r, o];
      return { text: JSON.stringify({ A: score(a, "A-r"), B: score(b, "B-r"),
        verdict: "one sentence" }), costUsd: 0.1, model: "claude-opus-5-5" };
    } };
}
const input = { job: "INT-effects", effect: "orb", round: 1,
  ours: [png("o1"), png("o2")],
  theirs: [png("t1")], rival: { id: "horizonx", name: "HorizonX",
    piece: "tools-plasma-orb", url: "https://horizonx.so/tools" } };

describe("the effect pair judge", () => {
  it("wins when ours is above on every point and each summary by the "
    + "margin", async () => {
    const v = await marketingEffectPairJudge(deps(9, 6), input);
    expect(v.outcome).toBe("win");
    expect(v.falls).toEqual([]);
    expect(v.ours.colour).toBe(9);
    expect(v.rivalScores.colour).toBe(6);
    expect(v.ours.navigation).toBeNull();
    expect(v.reasons.ours).toEqual(["A-r"]);
    expect(v.reasons.rival).toEqual(["B-r"]);
  });
  it("maps the scores to the right side whichever order it is shown",
    async () => {
      const v = await marketingEffectPairJudge(deps(9, 6, false), input);
      expect(v.shown).toEqual(["rival", "ours"]);
      expect(v.outcome).toBe("win");
      expect(v.reasons.ours).toEqual(["B-r"]);
    });
  it("loses when the rival scores higher (planted fault)", async () => {
    const v = await marketingEffectPairJudge(deps(5, 8), input);
    expect(v.outcome).toBe("lose");
    expect(v.falls.map((f) => f.criterion)).toContain("colour");
  });
  it("loses when ours is above by less than the margin", async () => {
    const v = await marketingEffectPairJudge(deps(7.5, 7), input);
    expect(v.outcome).toBe("lose");
    expect(v.falls.map((f) => f.criterion)).toContain("aesthetics");
  });
  it("shows the judge nothing that says whose a file is", async () => {
    const calls: { task: string; files: { name: string }[] }[] = [];
    await marketingEffectPairJudge(deps(9, 6, true, calls), input);
    const call = calls[0]!;
    const seen = call.files.map((f) => f.name).join(" ") + call.task;
    expect(seen).not.toMatch(/ours|rival|horizonx|plasma|o1|t1/i);
    expect(call.files.map((f) => f.name)).toEqual(["A-view1.png",
      "A-view2.png", "B-view1.png"]);
  });
  it("asks a judge with no sentence twice, then stops", async () => {
    let n = 0;
    const silent: MarketingEffectPairDeps = { ...deps(5, 8),
      judge: async () => { n++; return { text: JSON.stringify({ A: score(5),
        B: score(8), verdict: " " }), costUsd: 0.1, model: "m" }; } };
    await expect(marketingEffectPairJudge(silent, input))
      .rejects.toThrow("no verdict sentence");
    expect(n).toBe(2);
  });
  it("asks again once on a slip, and a second slip stops it", async () => {
    let n = 0;
    const slip: MarketingEffectPairDeps = { ...deps(9, 6),
      judge: async () => { n++; return { text: n === 1 ? "no json"
        : JSON.stringify({ A: score(9), B: score(6), verdict: "v" }),
      costUsd: 0.1, model: "claude-opus-5-5" }; } };
    const v = await marketingEffectPairJudge(slip, input);
    expect(n).toBe(2);
    expect(v.costUsd).toBeCloseTo(0.2);
    n = -5;
    const bad: MarketingEffectPairDeps = { ...slip,
      judge: async () => ({ text: "no json", costUsd: 0, model: "m" }) };
    await expect(marketingEffectPairJudge(bad, input)).rejects.toThrow();
  });
  it("wraps a long reason into short lines and loses no word", () => {
    const text = "word ".repeat(60).trim();
    const lines = marketingWrapLines(text);
    expect(lines.every((l) => l.length <= 70)).toBe(true);
    expect(lines.join(" ")).toBe(text);
  });
  it("refuses a score out of range or a missing reason", () => {
    const ok = { A: score(5), B: score(5), verdict: "v" };
    expect(() => marketingEffectPairParse(JSON.stringify(ok))).not
      .toThrow();
    expect(() => marketingEffectPairParse(JSON.stringify(
      { ...ok, A: { ...ok.A, colour: 11 } }))).toThrow(/A.colour/);
    expect(() => marketingEffectPairParse(JSON.stringify(
      { ...ok, B: { ...ok.B, reason: "" } }))).toThrow(/reason/);
  });
  it("names every point it judges in the task", () => {
    const t = marketingEffectPairTask({ A: ["A-view1.png"],
      B: ["B-view1.png"] });
    for (const p of MARKETING_EFFECT_POINTS) expect(t).toContain(p);
  });
});

describe("a judge's long reason", () => {
  it("is kept whole, never cut or refused", async () => {
    const long = Array.from({ length: 400 }, (_, i) => `word${i}`).join(" ");
    const d = deps(9, 6);
    d.judge = async () => ({ model: "m", costUsd: 0.1,
      text: JSON.stringify({ A: score(9, long), B: score(6, long),
        verdict: long }) });
    const v = await marketingEffectPairJudge(d, input);
    expect(v.reasons.ours.join(" ")).toBe(long);
    expect(v.reasons.rival.join(" ")).toBe(long);
  });
});

describe("the pair judge's talk", () => {
  it("is each order's own, and needs the order", async () => {
    const d = { ...deps(5, 8), talks: marketingTalkMemory() };
    const of = (job: string) => marketingEffectPairJudge(d,
      { ...input, job, words: `I made it for ${job}.` });
    const one = await of("C-0001-J001");
    const two = await of("C-0001-J002");
    expect(two.talk!.id).not.toBe(one.talk!.id);
    expect(JSON.stringify(two.talk)).not.toContain("C-0001-J001");
    await expect(of("")).rejects.toThrow("job");
  });
});
