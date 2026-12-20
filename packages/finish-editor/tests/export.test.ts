import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { finishValues } from "../src/controls";
import { finishExport } from "../src/export";
import { BRAND, fixture } from "./kit";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "finish-editor-"));
afterAll(() => fs.rmSync(dir, { recursive: true, force: true }));
const base = { picture: fixture(), brand: BRAND, name: "hero-one" };

describe("the export", () => {
  it("writes two sizes and each passes the colour check", async () => {
    const out = path.join(dir, "ok");
    const r = await finishExport({ ...base, out, sizes: [240, 480],
      values: finishValues({ contrast: 0.1 }) });
    expect(r.ok).toBe(true);
    expect(r.files.map((f) => f.width)).toEqual([240, 480]);
    expect(r.files.every((f) => f.colour.ok)).toBe(true);
    expect(fs.readdirSync(out).sort()).toEqual(
      ["hero-one-240x160.jpg", "hero-one-480x320.jpg"]);
  });
  it("measures the brand patches when the colours are untouched",
    async () => {
      const r = await finishExport({ ...base, out: path.join(dir, "n"),
        sizes: [480], values: finishValues() });
      const rows = r.files[0]!.colour.brand;
      expect(rows.every((b) => b.pixels > 100 && b.deltaE < 3)).toBe(true);
    });
  it("removes and refuses a file that fails the check", async () => {
    const out = path.join(dir, "bad");
    const r = await finishExport({ ...base, out, sizes: [480],
      values: finishValues(), bounds: { colourDeltaE: 0.0001 } });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.refusals[0]).toMatch(/moved/);
    expect(fs.readdirSync(out)).toEqual([]);
  });
  it("refuses a bad name or size without writing", async () => {
    const r = await finishExport({ ...base, out: path.join(dir, "no"),
      name: "../x", sizes: [480], values: finishValues() });
    expect(r.ok).toBe(false);
    expect(fs.existsSync(path.join(dir, "no"))).toBe(false);
  });
});
