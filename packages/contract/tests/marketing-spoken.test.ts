// The one check of whether a seat said something.
import { describe, expect, it } from "vitest";
import { marketingSpoken } from "../src";

describe("an answer with no words", () => {
  it.each(["", "  ", "-", "...", "\u200b", "\u3164", "{}", "true", "False",
    "null", "[null]", "\"false\"", "false.", "```json\n{}\n```", "<br>",
    "<p></p>", "&nbsp;", "<p>null</p>", "N/A", "n / a", "none", "None.",
    "undefined", "error", "{\"error\":\"rate limit\"}", "،،،"])(
    "%j says nothing", (w) => {
      expect(marketingSpoken(w)).toBe(false);
    });

  it.each(["Yes.", "No.", "نعم", "42", "None of these fit.",
    "The error is on page 2.", "<p>It ships Monday.</p>", "a < b"])(
    "%j says something", (w) => {
      expect(marketingSpoken(w)).toBe(true);
    });
});
