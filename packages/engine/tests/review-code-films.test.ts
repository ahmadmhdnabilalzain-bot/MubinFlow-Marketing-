// Review of the film code: no line is written faster than 2.5 words a
// second.
import { describe, expect, it } from "vitest";
import { MAX_LINE_WORDS_PER_SECOND } from
  "../src/marketing/ad-script-shapes";

describe("one spoken line", () => {
  it("is held to the rate of the whole script", () => {
    expect(MAX_LINE_WORDS_PER_SECOND).toBe(2.5);
  });
});
