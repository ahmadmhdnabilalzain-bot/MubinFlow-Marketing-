import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(new URL("../../..", import.meta.url).pathname);
const rows = ["d", "d2", "d3"].flatMap((p) => JSON.parse(readFileSync(
  join(root, `org/horizonx-catalogue/${p}.json`), "utf8")) as {
  url: string; ours?: string[]; verdict?: string;
  gap?: { unit: string } }[]);

describe("rows held by this package", () => {
  const mine = rows.filter((r) => r.verdict !== undefined);
  it("claim no win: every earlier verdict is void (LEDGER 4tl)", () => {
    expect(mine.map((r) => r.url)).toEqual([]);
    for (const r of rows) {
      for (const f of r.ours ?? []) {
        expect(existsSync(join(root, f)), `${r.url} ${f}`).toBe(true);
      }
    }
  });

  it("leave no image-effect row without ours or a named gap", () => {
    for (const r of rows.filter((x) => x.url.includes("/textures/"))) {
      expect(r.verdict !== undefined || r.gap?.unit !== undefined
        || (r.ours?.length ?? 0) > 0, r.url).toBe(true);
    }
  });
});
