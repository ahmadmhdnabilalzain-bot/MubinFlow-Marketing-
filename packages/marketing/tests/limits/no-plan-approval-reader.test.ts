// The paid order is the one source of what is paid: no product code
// reads an approved plan's record. The one file left is named until its
// owner moves it (the list then empties).
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "../../../..");
const LEFT = [
  "packages/marketing/src/marketing/services/queue-paid-plan.ts"];
const READS = /\.(list|get)\([^;]{0,80}?"plan-approval"/s;

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      return ["node_modules", ".next"].includes(e.name) ? [] : files(p);
    }
    return /\.(ts|tsx|mjs)$/.test(e.name) ? [p] : [];
  });
}

describe("no reader of plan-approval", () => {
  it("is left in product code", () => {
    const src = [...readdirSync(join(ROOT, "packages"))
      .map((n) => join(ROOT, "packages", n, "src")),
    join(ROOT, "apps/web/src"), join(ROOT, "tools/lib")];
    const found = src.flatMap((d) => {
      try { return files(d); } catch { return []; }
    }).filter((f) => READS.test(readFileSync(f, "utf8")))
      .map((f) => relative(ROOT, f));
    expect(found).toEqual(LEFT);
  });
});
