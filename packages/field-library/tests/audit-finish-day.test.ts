// What is due is judged by the UAE's day: after 20:00 UTC it is
// already tomorrow in Dubai.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.join(import.meta.dirname, "..");

describe("cli due", () => {
  it("lists a record on its day in Dubai", () => {
    const out = mkdtempSync(path.join(tmpdir(), "fl-day-"));
    mkdirSync(path.join(out, "dubai"));
    writeFileSync(path.join(out, "dubai", "x.json"), JSON.stringify(
      { leafId: "x", cityId: "dubai", readAgainBy: "2026-04-15" }));
    const clock = path.join(out, "clock.mjs");
    writeFileSync(clock, `const D = Date, at = "2026-04-14T21:00:00Z";
globalThis.Date = class extends D {
  constructor(...a) { super(...(a.length ? a : [at])); }
};`);
    const said = execFileSync(process.execPath, ["--import", "tsx",
      "--import", clock, "src/cli.ts", "due", "--out", out],
    { cwd: root, encoding: "utf8", timeout: 30_000 });
    expect(said.trim()).toBe("dubai x 2026-04-15");
  }, 40_000);
});
