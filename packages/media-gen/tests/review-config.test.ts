// Cache or thinking limit, chosen for each call from the prices
// (LEDGER 4mk seat, w-gemini-cache): the cache wins only when the
// start of the call was sent lately and is big enough that reading it
// saves more than the thinking limit does.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { geminiReview } from "../src";
import { json, scripted } from "./kit";

const ok = json(200, { candidates: [{ content: { parts: [{ text: "ok" }] },
  finishReason: "STOP" }], usageMetadata: { promptTokenCount: 10,
  candidatesTokenCount: 1 } });
const body = (r: { body?: string }) => JSON.parse(r.body ?? "{}");
const block = (tokens: number, salt: string) =>
  `${salt} ${"word ".repeat(Math.ceil(tokens * 4 / 5))}`;
const pair = async (tokens: number, gapMs: number, salt: string,
  phase = "review") => {
  const s = scripted(() => ok);
  let t = 1_000_000;
  const c = { http: s.http, key: "", now: () => t };
  const task = (q: string) => ({ phase, system: `Role ${salt}.`,
    task: `${block(tokens, salt)}\nQuestion: ${q}` });
  await geminiReview(c, task("one?"));
  t += gapMs;
  await geminiReview(c, task("two?"));
  return s.seen.map((q) => body(q).generationConfig);
};

describe("thinking limit or cache, by the prices", () => {
  it("a first call has no history: the thinking limit", async () => {
    const [first] = await pair(11_000, 1000, "first-a");
    expect(first.thinkingConfig.thinkingLevel).toBe("low");
    expect(first.maxOutputTokens).toBeGreaterThan(0);
  });
  it("the council's 11k packet, repeated: the thinking limit wins",
    async () => {
      const [, second] = await pair(11_000, 1000, "council-b");
      expect(second.thinkingConfig.thinkingLevel).toBe("low");
    });
  it("a 78k read, repeated within minutes: the cache wins, no "
    + "thinkingConfig, the output limit stays", async () => {
    const [, second] = await pair(78_000, 60_000, "floor-c");
    expect(second.thinkingConfig).toBeUndefined();
    expect(second.maxOutputTokens).toBeGreaterThan(0);
  });
  it("a 78k read repeated after the window: the thinking limit",
    async () => {
      const [, second] = await pair(78_000, 6 * 60_000, "late-d");
      expect(second.thinkingConfig.thinkingLevel).toBe("low");
    });
  it("a prefix under the model's minimum never counts as cache",
    async () => {
      const [, second] = await pair(3_000, 1000, "small-e");
      expect(second.thinkingConfig.thinkingLevel).toBe("low");
    });
  it("the creative work never gets the thinking limit, whatever the "
    + "price says", async () => {
    for (const phase of ["brainstorm", "draft", "concept-draft"]) {
      for (const [tokens, gap] of [[11_000, 1000], [78_000, 60_000],
        [3_000, 1000]] as const) {
        const got = await pair(tokens, gap, `cr-${phase}-${tokens}`, phase);
        for (const g of got) {
          expect(g.thinkingConfig).toBeUndefined();
          expect(g.maxOutputTokens).toBeGreaterThan(0);
        }
      }
    }
  });
  it("a phase in neither list is refused, not guessed", async () => {
    await expect(pair(100, 1, "x", "mystery")).rejects.toThrow(
      /neither list/);
  });
});

describe("the council's measured output ceilings", () => {
  const lim = JSON.parse(readFileSync(path.join(__dirname, "..", "..", "..",
    "org", "gemini-limits.json"), "utf8"));
  it("are 1.5 times the largest output measured for the phase", () => {
    for (const [phase, c] of Object.entries(lim.councilCeilings.perPhase) as
      [string, { measuredOut: number; maxOutputTokens: number }][]) {
      expect(c.maxOutputTokens, phase).toBe(Math.ceil(c.measuredOut
        * lim.councilCeilings.factor));
    }
  });
  it("are what each council phase's call is asked with", async () => {
    for (const phase of ["brainstorm", "draft", "review", "distinct",
      "bench"]) {
      const s = scripted(() => ok);
      await geminiReview({ http: s.http, key: "" },
        { phase, system: "s", task: "t" });
      expect(body(s.seen[0]!).generationConfig.maxOutputTokens, phase)
        .toBe(lim.councilCeilings.perPhase[phase].maxOutputTokens);
    }
  });
  it("leave any other phase at the default limit", async () => {
    const s = scripted(() => ok);
    await geminiReview({ http: s.http, key: "" },
      { phase: "floor-judge", system: "s", task: "t" });
    expect(body(s.seen[0]!).generationConfig.maxOutputTokens)
      .toBe(lim.maxOutputTokens);
  });
});

