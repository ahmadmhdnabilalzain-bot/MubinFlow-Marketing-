// A yes holds a letter or a digit that is really drawn: the same cases as
// the tools side reads (tools/talk-marks-only.test.mjs).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingEmptyWords } from "../src";

const CASES = JSON.parse(readFileSync(new URL(
  "../../../tools/lib/blank-words-cases.json", import.meta.url), "utf8")) as
  { name: string; words: string; said: boolean }[];

describe("words that show as nothing", () => {
  it.each(CASES)("$name", (c) => {
    expect(marketingEmptyWords(c.words)).toBe(!c.said);
  });
});
