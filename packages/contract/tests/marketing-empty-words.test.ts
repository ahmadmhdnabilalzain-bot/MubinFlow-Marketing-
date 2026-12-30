// A change must say what the piece becomes: empty words are refused in
// a review point, a return and a report alike (the one `becomes`).
import { expect, test } from "vitest";
import { MarketingChange, MarketingPoint, marketingSpoken }
  from "../src";

const change = { where: "the headline", wrong: "it names no offer",
  becomes: "the offer and its price", how: "lead with the price",
  stays: "the picture" };

const refusedAt = (becomes: string) => {
  const got = MarketingPoint.safeParse({ ...change, becomes, id: "p1",
    rule: "brief", kind: "note" });
  return got.success ? [] : got.error.issues[0]!.path;
};

// code refuses only no words, a lone value, or what is there said back;
// what words mean is judged by the one who must make the change
test.each([".", "?!", "— —", "none", "It names no offer.",
  "the headline"])(
  "refuses %s as what it becomes", (becomes) => {
    expect(refusedAt(becomes)).toEqual(["becomes"]);
  });

test.each(["make it pop", "better"])(
  "leaves the meaning of %s to the maker", (becomes) => {
    expect(refusedAt(becomes)).toEqual([]);
  });

test.each(["a fresh photo of the loaf", "nothing: remove the line",
  "No. 1 is gone", "a better lit shop front", "سعر العرض واضح"])(
  "takes %s", (becomes) => {
    expect(marketingSpoken(becomes)).toBe(true);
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
