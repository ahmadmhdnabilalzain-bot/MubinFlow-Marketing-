// One exclamation mark at most (org/settled/words.json).
import { describe, expect, it } from "vitest";
import { marketingTasteHabits } from "../../src/marketing";

const flagged = (t: string) => marketingTasteHabits(t)
  .some((h) => h.id === "any-exclamations");

describe("exclamation marks", () => {
  it("allows one and flags two", () => {
    expect(flagged("Fresh bread today!")).toBe(false);
    expect(flagged("Fresh bread! Come in!")).toBe(true);
  });
});
