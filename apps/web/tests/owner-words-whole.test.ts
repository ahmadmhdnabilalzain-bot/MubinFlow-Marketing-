// The owner's tables carry a client's own words whole.
import { describe, expect, it } from "vitest";
import { decisionFact, entryFact, supportFact } from "../src/owner/records";

const WORDS = "Please move the opening hours. ".repeat(12);

describe("the owner's tables", () => {
  it("carry the client's words whole", () => {
    expect(supportFact("c", { words: WORDS }).subject).toBe(WORDS);
    expect(entryFact("c", { message: WORDS }, []).subject).toBe(WORDS);
    expect(decisionFact("c", { message: WORDS }).subject).toBe(WORDS);
  });
});
