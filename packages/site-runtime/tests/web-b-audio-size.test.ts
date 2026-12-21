// Follow-ups 3B, item 8: mountAudio was over 100 lines. No function in
// the audio entry runs past about 30 lines (the house rule).
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const FILE = new URL("../src/web-b/audio/index.ts", import.meta.url);
const MAX = 30;

/** Length in lines of every top-level function: name -> lines. */
function lengths(src: string): Record<string, number> {
  const out: Record<string, number> = {};
  const lines = src.split("\n");
  let name = "", start = 0;
  lines.forEach((l, i) => {
    const m = /^(?:export )?(?:async )?function (\w+)/.exec(l);
    if (m) { name = m[1]!; start = i; }
    if (name && l === "}") { out[name] = i - start + 1; name = ""; }
  });
  return out;
}

describe("the audio entry", () => {
  const sizes = lengths(readFileSync(FILE, "utf8"));
  it("has mountAudio and splits it into small functions", () => {
    expect(sizes["mountAudio"]).toBeLessThanOrEqual(MAX);
    expect(Object.keys(sizes).length).toBeGreaterThan(8);
  });
  it("keeps every top-level function within 30 lines", () => {
    const long = Object.entries(sizes).filter(([, n]) => n > MAX);
    expect(long).toEqual([]);
  });
});
