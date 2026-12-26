// A change must say what the piece becomes: empty words are refused in
// a review point, a return and a report alike (the one `becomes`).
import { expect, test } from "vitest";
import { MarketingChange, marketingEmptyWords } from "../src";

const change = { where: "the headline", wrong: "it names no offer",
  becomes: "the offer and its price", how: "lead with the price",
  stays: "the picture" };

test.each(["none", "n/a", "As needed.", "better", "Make it better",
  "improve it", "TBD", "nothing", "more pop", "something else"])(
  "refuses %s as what it becomes", (becomes) => {
    const got = MarketingChange.safeParse({ ...change, becomes });
    expect(got.success).toBe(false);
    expect(got.error!.issues[0]!.path).toEqual(["becomes"]);
  });

test.each(["a fresh photo of the loaf", "nothing: remove the line",
  "No. 1 is gone", "a better lit shop front", "سعر العرض واضح"])(
  "takes %s", (becomes) => {
    expect(marketingEmptyWords(becomes)).toBe(false);
    expect(MarketingChange.safeParse({ ...change, becomes }).success)
      .toBe(true);
  });

test("keeps the other limits of a field: no cap, no control text", () => {
  const long = "the offer and its price, ".repeat(100);
  expect(MarketingChange.safeParse({ ...change, becomes: long }).success)
    .toBe(true);
  expect(MarketingChange.safeParse({ ...change, becomes: "a\u0000b" })
    .success).toBe(false);
});
