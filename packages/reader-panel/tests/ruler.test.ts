// The panel's ruler seat: a side's receipt is its own yes or no and its
// own words; a no is never read as a yes.
import { describe, expect, it } from "vitest";
import { panelRuler } from "../src/ruler";

const TALK = { id: "t", ruler: "managing-director", turns: [] } as never;
const SEEN = { brief: "THE BRIEF", client: "CLIENT WORDS", work: "WORK" };
const answering = (input: unknown) => panelRuler({ run: async (r: {
  dispatch: (n: string, i: unknown) => Promise<unknown> }) => {
  await r.dispatch("submit_words", input);
  return { reason: "finished", turns: 1, costMicros: 1, usage: {
    inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
} } as never, "m");

describe("a side's receipt of the panel's ruling", () => {
  for (const confirmed of [true, false]) {
    it(`carries confirmed ${confirmed} with its words`, async () => {
      const got = await answering({ confirmed, words: "My own line." })
        .have("copywriter", TALK);
      expect(got).toEqual({ confirmed, words: "My own line." });
    });
  }
  for (const stands of [true, false]) {
    it(`is given on a ruling with the ruler's stands ${stands}`, async () => {
      expect(await answering({ stands, words: "So." }).rule(TALK, SEEN))
        .toEqual({ stands, words: "So." });
    });
  }
  it("is not given with no work to rule on", async () => {
    await expect(answering({ words: "So." }).rule(TALK)).rejects
      .toThrow(/not shown the work/);
  });
  it("puts no take-back without the case, and shows it whole", async () => {
    await expect(answering({ takeBack: true, words: "So." })
      .takeBack!(TALK, "Take it back?", undefined))
      .rejects.toThrow(/not shown/);
    let task = "";
    const seats = panelRuler({ run: async (r: { task?: string;
      dispatch: (n: string, i: unknown) => Promise<unknown> }) => {
      task = JSON.stringify(r);
      await r.dispatch("submit_words", { takeBack: true, words: "So." });
      return { reason: "finished", turns: 1, costMicros: 1, usage: {
        inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
    } } as never, "m");
    await seats.takeBack!(TALK, "Take it back?", SEEN);
    for (const part of Object.values(SEEN)) expect(task).toContain(part);
  });
  it("says nothing of stands where the ruler does not", async () => {
    expect(await answering({ words: "So." }).rule(TALK, SEEN))
      .not.toHaveProperty("stands", expect.any(Boolean));
  });
  it("is refused when it does not say yes or no", async () => {
    await expect(answering({ words: "Fine." }).have("copywriter", TALK))
      .rejects.toThrow(/no words from copywriter/);
  });
});
