// Owner rule 4za: a limit stays only where something real breaks past
// it. Text lengths are aims for the writer, never refusals; every
// ceiling on a length or a count in the contract and the engine says
// why it is real.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MARKETING_RUNAWAY_CHARS, marketingProse,
} from "../src/index";
import { text } from "../src/primitives";

const ROOTS = ["../src", "../../engine/src"]
  .map((r) => join(__dirname, r));
/** The helpers that define the strict functions themselves. */
const HELPERS = new Set(["marketing-bounds.ts"]);
const KINDS = "id|path|url|standard|platform|security|rule|guard";
const REASON = new RegExp(`bound: (${KINDS})\\b`);
const CEILING = /(?<!Math)\.(max|length)\(|[{,] max: (?=[\dA-Z])/g;

/** Whether the ceiling at `at` limits a number's value, not a size. */
function onNumber(source: string, at: number): boolean {
  const before = source.slice(0, at);
  const made = [...before.matchAll(/z\s*\.\s*(\w+)\(/g)].pop();
  return made?.[1] === "number" || made?.[1] === "int";
}

/** Whether a reason is written on the line or the two lines above. */
function reasoned(lines: string[], row: number): boolean {
  return lines.slice(Math.max(0, row - 2), row + 1)
    .some((l) => REASON.test(l));
}

function unexplained(root: string, file: string): string[] {
  const source = readFileSync(join(root, file), "utf8");
  const lines = source.split("\n");
  return [...source.matchAll(CEILING)].flatMap((m) => {
    const rest = source.slice(m.index, m.index + 80);
    if (/^[^)]*MARKETING_RUNAWAY_/.test(rest)) return [];
    if (onNumber(source, m.index)) return [];
    const row = source.slice(0, m.index).split("\n").length - 1;
    if (lines[row]!.trimStart().match(/^(\*|\/\/)/)) return [];
    return reasoned(lines, row) ? [] : [`${file}:${row + 1}`];
  });
}

describe("limits that stay say why (rule 4za)", () => {
  it("has no ceiling on a length or a count without a reason", () => {
    const found = ROOTS.flatMap((root) =>
      readdirSync(root, { recursive: true, encoding: "utf8" })
        .filter((f) => f.endsWith(".ts") && !HELPERS.has(f))
        .flatMap((f) => unexplained(root, f)));
    expect(found).toEqual([]);
  });
});

describe.each([
  ["text", text(1, 90)], ["marketingProse", marketingProse(90)],
])("%s: the number is an aim", (_name, schema) => {
  it("accepts a text longer than the aim", () => {
    expect(schema.safeParse("word ".repeat(100)).success).toBe(true);
  });
  it("refuses an empty text", () => {
    expect(schema.safeParse("   ").success).toBe(false);
  });
  it("refuses a runaway text", () => {
    const long = "a".repeat(MARKETING_RUNAWAY_CHARS + 1);
    expect(schema.safeParse(long).success).toBe(false);
  });
});
