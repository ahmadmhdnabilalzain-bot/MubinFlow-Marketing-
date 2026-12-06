import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/\/\/.*$/gm, "").replace(/"(?:[^"\\]|\\.)*"/g, '""')
  .replace(/`(?:[^`\\]|\\.)*`/g, "``");

describe("the operator's numbers are arguments", () => {
  for (const f of ["attempts", "funding", "expectation"]) {
    it(`${f}.ts holds no literal 2 or 3`, () => {
      const src = strip(readFileSync(
        new URL(`../../src/marketing/${f}.ts`, import.meta.url), "utf8"));
      expect(src.match(/(?<![\w.])[23](?![\w.])/g)).toBeNull();
    });
  }
});
