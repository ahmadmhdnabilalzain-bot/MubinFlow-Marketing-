// What the intake agent is told for the cases code cannot decide (5dq).
import { describe, expect, it } from "vitest";
import { stagedChatRules } from "../src/intake-stages";

describe("the agent's rules for the plain and the unusual case", () => {
  const rules = stagedChatRules("website");
  it.each([
    ["an agency or not the owner", "an agency, or a person who is not"],
    ["several brands or branches", "brands or branches are each named"],
    ["a rival's address", "never the client's own `site`"],
    ["a file or page that is not theirs", "will not open, is not used"],
    ["a date we cannot meet", "a date we cannot meet is said at once"],
    ["a thing outside the five services", "is said plainly to be one we"],
    ["you decide", "never for a fact, a file, a licence"],
    ["a client who does not know", "your recommendation first and why"],
    ["a quiet client", "the talk is saved"],
  ])("%s", (_, words) => {
    expect(rules).toContain(words);
  });
});
