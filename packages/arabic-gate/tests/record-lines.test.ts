import { describe, expect, it } from "vitest";
import { marketingArabicApproved } from "../src/approve";
import { marketingArabicRecordProblems } from "../src/record";
import { CLEAN, LINES, NOW, PASS, rewrite, seat } from "./kit";

// The owner's lead ruled: a record stays good for a line only when that
// very line, byte for byte and under the same id, was in the judged
// text. Lines taken out change nothing.
const good = async () => (await marketingArabicApproved(
  { subject: "t", lines: LINES },
  { editor: seat("e", "sonnet", [PASS]),
    second: seat("s", "opus", [PASS]),
    writer: seat("w", "sonnet", [rewrite("a", "x")]),
    now: NOW, runTools: async () => CLEAN })).record;
const first = LINES[0]!;
const held = "the record is for another text";
const of = async (lines: typeof LINES) =>
  marketingArabicRecordProblems(await good(), lines);

describe("a record, line by line", () => {
  it("passes when lines were only taken out", async () => {
    expect(await of([first])).toEqual([]);
    expect(await of([...LINES].reverse())).toEqual([]);
  });
  it("holds a line changed by one character", async () => {
    for (const changed of [{ ...first, ar: `${first.ar} ` },
      { ...first, en: `${first.en}!` }]) {
      expect(await of([changed])).toContain(held);
    }
  });
  it("holds an added line", async () => {
    expect(await of([...LINES, { id: "new", ar: first.ar, en: first.en! }]))
      .toContain(held);
  });
  it("holds a line moved to another id", async () => {
    expect(await of([{ ...first, id: "other" }])).toContain(held);
  });
  it("passes nothing for a text with no line left", async () => {
    expect(await of([])).toEqual(["no line is left to show"]);
  });
});
