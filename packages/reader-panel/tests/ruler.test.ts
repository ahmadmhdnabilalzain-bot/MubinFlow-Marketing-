// The panel's ruler seat: a side's receipt is its own yes or no and its
// own words; a no is never read as a yes.
import { describe, expect, it } from "vitest";
import { panelRuler } from "../src/ruler";

const TALK = { id: "t", ruler: "managing-director", turns: [] } as never;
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
  it("is given on a ruling under which the piece stays held", async () => {
    expect(await answering({ words: "It is dropped." }).rule(TALK))
      .toEqual({ stands: false, words: "It is dropped." });
  });
  it("is refused when it does not say yes or no", async () => {
    await expect(answering({ words: "Fine." }).have("copywriter", TALK))
      .rejects.toThrow(/no words from copywriter/);
  });
});
