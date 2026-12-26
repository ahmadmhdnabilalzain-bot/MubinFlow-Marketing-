// Every row a person is asked to answer says what takes the answer: a
// shelf, or a talk's own subject. A row with neither refuses its answer.
// The calls are found in every package's source, never listed here.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "../../..");
const SHELF = /"(ads|search|run|client-words|chat)"/;
const TALKS_OWN = /marketingTalk(Held|Act)Subject\(/;

const sources = () => readdirSync(ROOT).flatMap((p) => {
  const src = join(ROOT, p, "src");
  return existsSync(src)
    ? (readdirSync(src, { recursive: true }) as string[])
      .filter((f) => f.endsWith(".ts")).map((f) => join(src, f)) : [];
});

/** Where a call of the row's writer names neither, as file:line. */
function bare(file: string): string[] {
  const parts = readFileSync(file, "utf8").split(/marketingHeldAlarm\(/);
  return parts.slice(1).flatMap((after, i) => {
    const before = parts.slice(0, i + 1).join("marketingHeldAlarm(");
    // the call ends where its statement does, not at a ";" in its words
    const call = after.split(/\)\)\s*\{|\);/)[0]!;
    if (before.endsWith("function ") || SHELF.test(call)
      || TALKS_OWN.test(call)) return [];
    // the subject by name: what that name was last given in this file
    const name = call.split(",")[2]?.trim() ?? "";
    const given = before.split(new RegExp(`const ${name} = `));
    if (given.length > 1 && TALKS_OWN.test(given.at(-1)!.split(";")[0]!)) {
      return [];
    }
    return [`${file.slice(ROOT.length + 1)}:${before.split("\n").length}`];
  });
}

describe("every alarm row", () => {
  it("names what takes its answer", () => {
    expect(sources().flatMap(bare)).toEqual([]);
  });
});
