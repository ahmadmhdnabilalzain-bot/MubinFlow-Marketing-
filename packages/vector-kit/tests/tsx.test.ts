import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));

describe("under tsx", () => {
  it("outlines a Latin and an Arabic word", () => {
    const out = execFileSync(process.execPath, ["--import", "tsx",
      join(here, "fixtures", "outline.mts")],
    { cwd: join(here, ".."), encoding: "utf8" });
    const r = JSON.parse(out.trim().split("\n").pop()!);
    expect(r.latin).toBeGreaterThan(100);
    expect(r.arabic).toBeGreaterThan(50);
    expect(r.joined).toBeGreaterThan(0);
    expect(r.d).toBe(true);
  });
});
