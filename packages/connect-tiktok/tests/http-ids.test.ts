// Long TikTok ids stay strings: JSON.parse would round them.
import { describe, expect, it } from "vitest";
import { parseTikTok, quoteBigIds } from "../src/http";

const BIG = "7043626160646946818";

describe("long TikTok ids", () => {
  it("JSON.parse alone corrupts a 19-digit id", () => {
    expect(String(JSON.parse(`{"id":${BIG}}`).id)).not.toBe(BIG);
  });
  it("keeps ids in objects and arrays as strings", () => {
    const j = parseTikTok(`{"a":${BIG},"b":[4,${BIG}],"c":12.5}`);
    expect(j).toEqual({ a: BIG, b: [4, BIG], c: 12.5 });
  });
  it("is idempotent and leaves quoted ids alone", () => {
    const once = quoteBigIds(`{"a":${BIG}}`);
    expect(quoteBigIds(once)).toBe(once);
    expect(parseTikTok(`{"a":"${BIG}"}`)).toEqual({ a: BIG });
  });
});
