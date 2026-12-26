// The one list of cases for "did the work change?", run here for the
// app's mark; tools/lib/really-changed.mjs answers the same list.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { marketingMarkOf } from "../../src/marketing";

const cases = JSON.parse(readFileSync(new URL(
  "../../../../tools/lib/really-changed-cases.json", import.meta.url),
"utf8")) as { name: string; before: unknown; after: unknown;
  changed: boolean }[];

describe("the shared cases of a real change", () => {
  it.each(cases)("$name", ({ before, after, changed }) => {
    expect(marketingMarkOf(before) !== marketingMarkOf(after))
      .toBe(changed);
  });
});
