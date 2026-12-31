import { describe, expect, it } from "vitest";
import { pointedSeats } from "../../../tools/lib/points-testkit.mjs";
import { marketingMockupJudge, marketingMockupParse,
  marketingMockupTask } from "../src/index";

const f = (n: string) => ({ name: n, bytes: new Uint8Array([1]) });
const answer = (a: number, b: number) => JSON.stringify({
  A: { colour: a, layout: a, imagery: a, originality: a, reason: "a" },
  B: { colour: b, layout: b, imagery: b, originality: b, reason: "b" },
  verdict: "v" });
const deps = (text: string, first: "ours" | "rival" = "ours") => ({
  judge: async () => ({ text, costUsd: 0.1, model: "m" }),
  shuffle: <T,>(x: T[]) => (first === "ours" ? x : [...x].reverse()),
  now: () => "t" });
const input = { mockup: "device", round: 1, rival: { id: "hx", page: "p",
  url: "https://x.test" }, ours: [f("o.png")], theirs: [f("r.png")] };

describe("mockup judge", () => {
  it("is blind: the task names only letters", () => {
    expect(marketingMockupTask({ A: ["A-view1.png"], B: ["B-view1.png"] }))
      .not.toMatch(/ours|rival|horizonx/i);
  });
  it("refuses an answer with a missing or out-of-range score", () => {
    expect(() => marketingMockupParse("no json")).toThrow(/no scores/);
    expect(() => marketingMockupParse(answer(11, 5))).toThrow(/0 to 10/);
  });
  it("ours wins only when it beats the rival by the margin", async () => {
    const win = await marketingMockupJudge(deps(answer(9, 6)), input);
    expect(win.outcome).toBe("win");
    const close = await marketingMockupJudge(deps(answer(7, 7)), input);
    expect(close.outcome).toBe("lose");
    expect(close.falls.length).toBeGreaterThan(0);
  });
  it("reads the letters back through the shuffle", async () => {
    const v = await marketingMockupJudge(deps(answer(9, 3), "rival"),
      input);
    expect(v.shown).toEqual(["rival", "ours"]);
    expect(v.ours.imagery).toBe(3);
    expect(v.outcome).toBe("lose");
  });
  it("asks a judge with no sentence twice, then stops", async () => {
    let n = 0;
    const silent = answer(3, 9).replace('"verdict":"v"', '"verdict":""');
    const d = { ...deps(""), judge: async () => { n++;
      return { costUsd: 0.1, model: "m", text: silent }; } };
    await expect(marketingMockupJudge(d, input))
      .rejects.toThrow("no verdict sentence");
    expect(n).toBe(2);
  });
  it("asks again once when the first answer is broken", async () => {
    let n = 0;
    const d = { ...deps(""), judge: async () => ({ costUsd: 0.1, model: "m",
      text: n++ === 0 ? "oops" : answer(9, 1) }) };
    const v = await marketingMockupJudge(d, input);
    expect(n).toBe(2);
    expect(v.costUsd).toBeCloseTo(0.2);
  });
});

describe("a mockup judge's long reason", () => {
  it("is kept whole, never cut", async () => {
    const long = Array.from({ length: 400 }, (_, i) => `word${i}`).join(" ");
    const text = answer(9, 6).replace('"reason":"a"', `"reason":"${long}"`)
      .replace('"reason":"b"', `"reason":"${long}"`)
      .replace('"verdict":"v"', `"verdict":"${long}"`);
    const v = await marketingMockupJudge(deps(text), input);
    const reasons = Object.values(v.reasons);
    expect(reasons).toHaveLength(3);
    for (const lines of reasons) {
      expect(lines.join(" ")).toBe(long);
    }
  });
});

describe("a mockup talk that goes up", () => {
  it("shows the ruler the rival, the maker's words and the falls",
    async () => {
      const { marketingTalkMemory } = await import(
        "@payroll/engine/marketing");
      const shown: { brief: string; client: string; work: string }[] = [];
      const d = { ...deps(answer(3, 9)), talks: marketingTalkMemory(),
        seats: pointedSeats({ rule: async (_t: unknown, seen: never) => {
          shown.push(seen);
          return "Change the light.";
        }, have: async () => ({ confirmed: true, words: "I will." }) }) };
      let round = 0;
      while (shown.length === 0 && round < 8) {
        round += 1;
        await marketingMockupJudge(d as never,
          { ...input, round, words: `Round ${round} mockup.` });
      }
      expect(shown).toHaveLength(1);
      expect(shown[0]!.brief).toContain("https://x.test");
      expect(shown[0]!.client).toContain("no client's words");
      for (const part of ["o.png", `Round ${round} mockup.`, "imagery"]) {
        expect(shown[0]!.work).toContain(part);
      }
    });
});
