// The seat that answers on a click cap: a plain yes or no in its own
// words, or nothing. Code fills in neither.
import { describe, expect, it } from "vitest";
import { capSeatOf } from "../src/ads-bidder";

const ask = (flag: "confirmed" | "stands") => ({ role:
  "performance-lead", question: "Confirm?", material: "AED 1", flag });
const answer = (text: string, flag: "confirmed" | "stands"
  = "confirmed") => capSeatOf(async () => text)("c", "o", ask(flag));

describe("the click cap seat", () => {
  it("reads the word asked for and the seat's own words", async () => {
    expect(await answer('{"confirmed": false, "words": "Too dear."}'))
      .toEqual({ yes: false, words: "Too dear." });
    expect(await answer('{"stands": true, "words": "Keep it."}',
      "stands")).toEqual({ yes: true, words: "Keep it." });
  });
  it.each([["no flag", '{"words": "Fine."}'],
    ["a flag as text", '{"confirmed": "yes", "words": "Fine."}']])(
    "%s: neither yes nor no", async (_n, text) => {
      expect(await answer(text)).toEqual({ words: "Fine." });
    });
  it("gives no words where there are none", async () => {
    expect(await answer("yes, fine")).toEqual({ words: "" });
  });
});
