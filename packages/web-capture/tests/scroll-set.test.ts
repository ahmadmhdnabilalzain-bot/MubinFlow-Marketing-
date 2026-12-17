import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../../site-look/src/chromium";
import { capture, type Manifest } from "../src";
import { budget, viewportTops } from "../src/scroll-set";
import { site, type Site } from "./kit";

const d = findChromium() !== null ? describe : describe.skip;
let s: Site;
beforeAll(async () => { s = await site(); }, 60000);
afterAll(async () => { await s?.close(); });

const run = async (path: string, extra = {}): Promise<Manifest> => {
  const out = mkdtempSync(join(tmpdir(), "wc-set-"));
  const r = await capture(`${s.url}${path}`, { out, allowLocal: true,
    phoneOnly: true, scrollSet: true, ...extra });
  if (!r.ok) throw new Error(r.why);
  return r.manifest;
};
const size = (out: string, f: string) => {
  const b = readFileSync(join(out, f));
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
};

describe("the budget of a set", () => {
  it("keeps room for strips and folds, and the first and last screen",
    () => {
      expect(budget(12, 2, 3)).toEqual({ strips: 2, folds: 3,
        viewports: 7 });
      expect(budget(12, 9, 9)).toEqual({ strips: 3, folds: 3,
        viewports: 6 });
      const v = viewportTops(8440, 844, 4);
      expect(v.tops[0]).toBe(0);
      expect(v.tops.at(-1)).toBe(7596);
      expect(v.tops.length).toBe(4);
      expect(v.left).toBeGreaterThan(0);
    });
});

d("the phone as a person scrolls it", () => {
  it("finds the strip and the folds by the page's structure", async () => {
    const m = await run("/set");
    const sc = m.views[0]!.scroll!;
    expect(sc.found).toEqual({ strips: 1, folds: 2 });
    const kinds = sc.parts.map((p) => p.kind);
    expect(kinds.filter((k) => k === "strip")).toHaveLength(1);
    expect(kinds.filter((k) => k === "fold")).toHaveLength(2);
    expect(kinds.filter((k) => k === "viewport").length)
      .toBeGreaterThanOrEqual(3);
    // viewports first, in order down the page, then strips, then folds
    expect(kinds.join(",")).toMatch(/^(viewport,)+strip,fold,fold$/);
    const tops = sc.parts.filter((p) => p.kind === "viewport")
      .map((p) => p.at);
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
  }, 120000);

  it("takes viewport pictures at 390 x 844 and keeps the full page",
    async () => {
      const m = await run("/set");
      const v = m.views[0]!;
      for (const p of v.scroll!.parts.filter((x) => x.kind === "viewport")) {
        expect(size(m.out, p.file)).toEqual({ w: 390, h: 844 });
      }
      expect(existsSync(join(m.out, v.pictures.full))).toBe(true);
      expect(size(m.out, v.pictures.full).h).toBeGreaterThan(2000);
    }, 120000);

  it("shows the strip moved along and the fold opened", async () => {
    s.seen.length = 0;
    const m = await run("/set");
    const parts = m.views[0]!.scroll!.parts;
    const strip = parts.find((p) => p.kind === "strip")!;
    // three cards at 300 in a 390 strip: three positions stacked
    expect(size(m.out, strip.file).h).toBeGreaterThanOrEqual(220 * 3);
    const folds = parts.filter((p) => p.kind === "fold");
    expect(folds.map((f) => f.label).join("|")).toMatch(/Receipt/);
    expect(folds.map((f) => f.label).join("|")).toMatch(/More/);
    for (const f of folds) expect(size(m.out, f.file))
      .toEqual({ w: 390, h: 844 });
    // each fold was really opened for its picture, then closed again
    const marks = s.seen.filter((x) => x.includes("/mark/"))
      .map((x) => x.split("/mark/")[1]);
    for (const n of ["receipt", "menu"]) {
      const at = (w: string) => marks.indexOf(`${n}-${w}`);
      expect(at("open"), `${n} opened`).toBeGreaterThanOrEqual(0);
      expect(marks.lastIndexOf(`${n}-closed`), `${n} closed again`)
        .toBeGreaterThan(at("open"));
    }
  }, 120000);

  it("holds to the cap and says what it left out", async () => {
    const m = await run("/set", { scrollCap: 4 });
    const sc = m.views[0]!.scroll!;
    // cap 4: the strip and both folds are kept, two screens remain
    expect(sc.parts.map((p) => p.kind).join(",")).toBe(
      "viewport,viewport,strip,fold,fold");
    expect(sc.left.viewports).toBeGreaterThanOrEqual(1);
    expect(sc.parts.filter((p) => p.kind === "viewport").at(-1)!.at)
      .toBeGreaterThan(1000);
  }, 120000);

  it("gives a plain page its screens only, and no set when not asked",
    async () => {
      const m = await run("/plain");
      const sc = m.views[0]!.scroll!;
      expect(sc.found).toEqual({ strips: 0, folds: 0 });
      expect(sc.parts.every((p) => p.kind === "viewport")).toBe(true);
      const off = await run("/set", { scrollSet: false });
      expect(off.views[0]!.scroll).toBeUndefined();
    }, 120000);

  it("leaves desktop alone", async () => {
    const out = mkdtempSync(join(tmpdir(), "wc-set-"));
    const r = await capture(`${s.url}/set`, { out, allowLocal: true,
      scrollSet: true });
    if (!r.ok) throw new Error(r.why);
    const [dk, ph] = r.manifest.views;
    expect(dk!.size).toBe("desktop");
    expect(dk!.scroll).toBeUndefined();
    expect(ph!.scroll).toBeDefined();
  }, 120000);
});
