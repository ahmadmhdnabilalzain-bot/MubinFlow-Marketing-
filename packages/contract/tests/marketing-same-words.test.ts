// Invisible characters are dropped before words are compared, here as in
// the shared list of "did the work change" (LEDGER 5dp).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingSameWords } from "../src";

type Case = { name: string; before: unknown; after: unknown;
  changed: boolean };
const CASES = (JSON.parse(readFileSync(new URL(
  "../../../tools/lib/really-changed-cases.json", import.meta.url),
"utf8")) as Case[]).filter((c) => /zero-width|mark|isolate|hyphen|joiner/
  .test(c.name) && !c.changed);

describe("the same words with an invisible mark", () => {
  it("has the joiner and soft hyphen cases", () => {
    expect(CASES.map((c) => c.name)).toEqual(expect.arrayContaining(
      ["a zero-width joiner", "a soft hyphen"]));
  });
  it.each(CASES)("$name", (c) => {
    expect(marketingSameWords(c.before as string, c.after as string))
      .toBe(true);
  });
  it("still tells words apart", () => {
    expect(marketingSameWords("abcd", "ab cd")).toBe(false);
  });
});
