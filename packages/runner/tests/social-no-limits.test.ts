// A seat's whole answer is used: a creative director who gives eight
// reasons is heard, not thrown away (LEDGER 4za, 22 December).
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const src = readFileSync(new URL("../src/social-agents.ts",
  import.meta.url), "utf8");

test("no small number refuses a social seat's answer", () => {
  const caps = [...src.matchAll(/\.max\(([^)]+)\)/g)].map((m) => m[1]);
  // only the platforms' own maxima, and the number asked for, stand
  expect(caps.filter((c) => !/^MOST_(SLIDES - 1|HASHTAGS)$|^asked$/.test(c!)))
    .toEqual([]);
});
