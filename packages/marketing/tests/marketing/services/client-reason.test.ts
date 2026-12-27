// What the client's page would drop is refused at the door, never lost.
import { describe, expect, it } from "vitest";
import { marketingReasonUnfit }
  from "../../../src/marketing/services/given-back";

describe("a reason written for the client", () => {
  it.each(["Our language model misread it.", "The LLM got it wrong."])(
    "is refused where the page would drop it: %s", (words) => {
      expect(marketingReasonUnfit(words)).toContain("word of ours");
    });
});
