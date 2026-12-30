// The blind judge's words are taken only from an answer that is that one
// object: words quoted inside other words are none.
import { describe, expect, it } from "vitest";
import { marketingJudgeWords }
  from "../../../src/marketing/services/talks-n-judge";

const GOOD = JSON.stringify({ words: "B is the weakest." });

describe("the judge's own words", () => {
  it("are taken from the object alone, fenced or not", () => {
    for (const text of [GOOD, `\`\`\`json\n${GOOD}\n\`\`\``]) {
      expect(marketingJudgeWords(text)).toBe("B is the weakest.");
    }
  });
  it.each([`I could not see them: ${GOOD}`, `${GOOD} (not opened)`,
    `{"words":"..."}`, "no object"])("are none in %s", (text) => {
    expect(marketingJudgeWords(text)).toBeNull();
  });
});
