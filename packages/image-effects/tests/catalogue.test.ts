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
  // 4op voided the earlier judgings: a row keeps its verdict only once
  // it is judged again, so none may hold one now; each that does must
  // name a winning verdict file.
  it("every row that holds a verdict names a winning verdict file", () => {
    for (const r of mine) {
      expect(r.gap, r.url).toBeUndefined();
      expect(existsSync(join(root, r.verdict!)), r.url).toBe(true);
      const v = JSON.parse(readFileSync(join(root, r.verdict!), "utf8")) as
        { rounds: { outcome: string }[] };
      expect(v.rounds[v.rounds.length - 1]?.outcome, r.url).toBe("win");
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
