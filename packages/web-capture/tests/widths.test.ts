import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../../site-look/src/chromium";
import { capture, type Manifest } from "../src";
import { site, type Site } from "./kit";

const d = findChromium() !== null ? describe : describe.skip;
let s: Site;
beforeAll(async () => { s = await site(); }, 60000);
afterAll(async () => { await s?.close(); });

const width = (out: string, f: string) =>
  readFileSync(join(out, f)).readUInt32BE(16);

d("capture at chosen widths", () => {
  it("takes one view for each width, in place of the two sizes",
    async () => {
      const out = mkdtempSync(join(tmpdir(), "wc-widths-"));
      const r = await capture(`${s.url}/`, { out, allowLocal: true,
        widths: [320, 1024] });
      if (!r.ok) throw new Error(r.why);
      const m: Manifest = r.manifest;
      expect(m.views.map((v) => v.size)).toEqual(["w320", "w1024"]);
      expect(m.views.map((v) => v.viewport.w)).toEqual([320, 1024]);
      expect(width(out, m.views[0]!.pictures.first)).toBe(320);
      expect(width(out, m.views[1]!.pictures.first)).toBe(1024);
    }, 120000);

  it("keeps the old two sizes when no width is asked", async () => {
    const out = mkdtempSync(join(tmpdir(), "wc-widths-"));
    const r = await capture(`${s.url}/`, { out, allowLocal: true });
    if (!r.ok) throw new Error(r.why);
    expect(r.manifest.views.map((v) => v.size))
      .toEqual(["desktop", "phone"]);
  }, 120000);
});
