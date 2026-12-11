import { describe, expect, it } from "vitest";
import { findChromium } from "../../site-look/src/chromium";
import { launch, open, SLOP_RULES, slopOn, slopScore, widthSweep, WIDTHS }
  from "../src/index";
import { serve } from "../src/server";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BAD, CLIPPED, FITS, GOOD, WIDE } from "./slop-cases";

describe("slopScore", () => {
  it("starts at 100 and takes off each cost", () => {
    expect(slopScore([]).score).toBe(100);
    const r = slopScore([{ id: "gradient-text", saw: "x" },
      { id: "side-stripe", saw: "y" }, { id: "unknown", saw: "z" }]);
    expect(r.score).toBe(85);
    expect(r.findings.map((f) => f.id))
      .toEqual(["gradient-text", "side-stripe"]);
  });
  it("has a reason and a cost for every rule", () => {
    expect(Object.keys(SLOP_RULES)).toEqual(Object.keys(BAD));
    for (const r of Object.values(SLOP_RULES)) {
      expect(r.why.length).toBeGreaterThan(10);
      expect(r.cost).toBeGreaterThan(0);
    }
  });
});

const d = describe.skipIf(!findChromium());
const v = { name: "desktop" as const, width: 1440, height: 900,
  mobile: false };

d("slop checks in a browser", () => {
  it("passes a page with none of the tells", async () => {
    const b = await launch();
    const op = await open(b, v, "en", {});
    await op.page.setContent(GOOD);
    const r = await slopOn(op.page);
    expect(r.findings).toEqual([]);
    expect(r.score).toBe(100);
    await b.close();
  });
  for (const [id, html] of Object.entries(BAD))
    it(`flags ${id} and names what it saw`, async () => {
      const b = await launch();
      const op = await open(b, v, "en", {});
      await op.page.setContent(html);
      const r = await slopOn(op.page);
      const f = r.findings.find((x) => x.id === id);
      expect(f, JSON.stringify(r.findings)).toBeDefined();
      expect(f?.saw.length).toBeGreaterThan(8);
      expect(r.score).toBeLessThan(100);
      await b.close();
    });
});

d("eight widths", () => {
  it("renders every width and shoots each", async () => {
    const dir = await mkdtemp(join(tmpdir(), "w-"));
    await writeFile(join(dir, "index.html"), FITS);
    const srv = await serve(dir);
    const b = await launch();
    const rs = await widthSweep(b, srv.url, "/", "en",
      { out: dir, param: "lang" });
    expect(rs.map((r) => r.width)).toEqual(WIDTHS);
    expect(WIDTHS).toEqual([320, 375, 414, 768, 1024, 1280, 1440, 1920]);
    for (const r of rs) {
      expect(r.overflowX).toBe(false);
      expect(r.clipped).toEqual([]);
    }
    await b.close(); await srv.close();
  });
  it("flags sideways scroll on narrow widths only", async () => {
    const dir = await mkdtemp(join(tmpdir(), "w-"));
    await writeFile(join(dir, "index.html"), WIDE);
    const srv = await serve(dir);
    const b = await launch();
    const rs = await widthSweep(b, srv.url, "/", "en",
      { out: dir, param: "lang" });
    const over = rs.filter((r) => r.overflowX).map((r) => r.width);
    expect(over).toEqual([320, 375, 414]);
    expect(rs[0]?.wide.join()).toContain("div");
    await b.close(); await srv.close();
  });
  it("flags text cut off by its box", async () => {
    const dir = await mkdtemp(join(tmpdir(), "w-"));
    await writeFile(join(dir, "index.html"), CLIPPED);
    const srv = await serve(dir);
    const b = await launch();
    const rs = await widthSweep(b, srv.url, "/", "en",
      { out: dir, param: "lang" });
    expect(rs.every((r) => r.clipped.length === 1)).toBe(true);
    expect(rs[0]?.clipped[0]).toContain("A long line");
    await b.close(); await srv.close();
  });
});
