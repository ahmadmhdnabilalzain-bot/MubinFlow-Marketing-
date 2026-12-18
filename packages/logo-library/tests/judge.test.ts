// The logo pair judge (tools/lib/logo-pair.mjs) with the real floor
// comparison of the contract: a logo wins only when no point and no
// summary falls short of the rival's.
import { describe, expect, it } from "vitest";
import {
  MARKETING_FLOOR_CRITERIA, marketingFloorCompare,
} from "@payroll/contract";
// @ts-expect-error a plain .mjs tool without types
import * as pair from "../../../tools/lib/logo-pair.mjs";

const file = (n: string) => ({ name: n, bytes: new Uint8Array([1, 2, 3]) });
const answer = (a: number, b: number, oa = 6, ob = 6) => JSON.stringify({
  A: { type: a, colour: a, layout: a, imagery: a, originality: oa,
    reason: "Looks balanced." },
  B: { type: b, colour: b, layout: b, imagery: b, originality: ob,
    reason: "Looks heavy." }, verdict: "A is clearer." });

const deps = (text: string, calls: string[] = []) => ({
  judge: async (i: { task: string }) => {
    calls.push(i.task);
    return { text, costUsd: 0.1, model: "m" };
  },
  shuffle: <T,>(x: T[]) => x, now: () => "2026-12-18T00:00:00Z",
  compare: marketingFloorCompare,
});
const input = { logo: "finch", row: "amber-bird", round: 1,
  rival: { id: "horizonx", url: "https://horizonx.so/logos/amber-bird" },
  ours: [file("ours-1.png")], theirs: [file("rival-1.png")] };

describe("the points", () => {
  it("are the contract's ten, with four judged", () => {
    expect([...pair.ALL_POINTS].sort()).toEqual(
      [...MARKETING_FLOOR_CRITERIA].sort());
    expect(pair.LOGO_POINTS).toEqual(["type", "colour", "layout", "imagery"]);
  });
});

describe("the judgement", () => {
  it("shows the two blind and in the order given, ours first", async () => {
    const v = await pair.logoPairJudge(deps(answer(8, 5, 8, 3)), input);
    expect(v.shown).toEqual(["ours", "rival"]);
    expect(v.ours.type).toBe(8);
    expect(v.rivalScores.type).toBe(5);
    expect(v.outcome).toBe("win");
  });
  it("sends no name that tells whose a file is", async () => {
    const calls: string[] = [];
    await pair.logoPairJudge(deps(answer(8, 5, 8, 3), calls), input);
    expect(calls[0]).toContain("A-view1.png");
    expect(calls[0]).not.toMatch(/ours|rival|horizonx/i);
  });
  it("planted fault: a point one short of the rival's loses", async () => {
    const v = await pair.logoPairJudge(deps(JSON.stringify({
      A: { type: 7, colour: 7, layout: 7, imagery: 6, originality: 9,
        reason: "x" },
      B: { type: 7, colour: 7, layout: 7, imagery: 7, originality: 3,
        reason: "y" }, verdict: "z" })), input);
    expect(v.outcome).toBe("lose");
    expect(v.falls.map((f: { criterion: string }) => f.criterion))
      .toContain("imagery");
  });
  it("planted fault: equal scores lose on the margin", async () => {
    const v = await pair.logoPairJudge(deps(answer(7, 7, 6, 6)), input);
    expect(v.outcome).toBe("lose");
    expect(v.falls.some((f: { criterion: string }) =>
      f.criterion === "aesthetics")).toBe(true);
  });
  it("asks again once when the answer breaks the form", async () => {
    const calls: string[] = [];
    await expect(pair.logoPairJudge(deps("no json", calls), input))
      .rejects.toThrow(/no scores/);
    expect(calls.length).toBe(2);
    await expect(pair.logoPairJudge(deps(JSON.stringify({ A: {}, B: {},
      verdict: "v" })), input)).rejects.toThrow(/missing or not 0 to 10/);
  });
  it("wraps a long reason into lines of at most 76 characters", async () => {
    const long = "word ".repeat(120);
    const v = await pair.logoPairJudge(deps(JSON.stringify({
      A: { type: 8, colour: 8, layout: 8, imagery: 8, originality: 8,
        reason: long },
      B: { type: 5, colour: 5, layout: 5, imagery: 5, originality: 5,
        reason: "ok" }, verdict: "A" })), input);
    for (const l of v.reasons.ours) expect(l.length).toBeLessThanOrEqual(76);
  });
});

describe("the pack judgement", () => {
  const pk = (n: number, c = n) => ({ type: n, colour: n, layout: n,
    imagery: n, clarity: c, originality: n, reason: "r" });
  it("scores five points, clarity too, and compares all five", async () => {
    const text = JSON.stringify({ A: pk(8), B: pk(5), verdict: "A" });
    const v = await pair.logoPairJudge(deps(text), { ...input, kind: "pack",
      row: "mireva-skincare-brand-identity", logo: "noorla-skincare" });
    expect(v.kind).toBe("pack");
    expect(v.ours.clarity).toBe(8);
    expect(v.outcome).toBe("win");
  });
  it("planted fault: a clarity one short of the rival's loses", async () => {
    const text = JSON.stringify({ A: { ...pk(8), clarity: 4 }, B: pk(5),
      verdict: "A" });
    const v = await pair.logoPairJudge(deps(text), { ...input, kind: "pack" });
    expect(v.outcome).toBe("lose");
    expect(v.falls.map((f: { criterion: string }) => f.criterion))
      .toContain("clarity");
  });
  it("planted fault: an answer without clarity is refused for a pack",
    async () => {
      await expect(pair.logoPairJudge(deps(answer(8, 5)), { ...input,
        kind: "pack" })).rejects.toThrow(/clarity is missing/);
    });
  it("words the pack task about identity, not a logo on a panel", () => {
    const t = pair.logoPairTask({ A: ["a.png"], B: ["b.png"] }, "pack");
    expect(t).toContain("brand identity packs");
    expect(t).toContain("clarity");
    expect(pair.logoPairTask({ A: ["a.png"], B: ["b.png"] }))
      .not.toContain("clarity");
  });
});
