import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import { MARKETING_CURSORS, marketingCursorById, marketingCursorSchema,
  marketingCursorDefaults, marketingCursorNormalise, MarketingTracker,
  marketingCursorCatalogue, marketingCursorOffReason, MarketingCursor }
  from "../src/index";

const KINDS = ["pointer", "trail", "physics", "field", "lens", "text"];

describe("the library", () => {
  it("holds 41 cursors with unique kebab-case ids", () => {
    expect(MARKETING_CURSORS).toHaveLength(41);
    const ids = MARKETING_CURSORS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it("covers every kind", () => {
    for (const k of KINDS)
      expect(MARKETING_CURSORS.some((c) => c.kind === k)).toBe(true);
  });
  it("gives each cursor three hex colours and sane own sliders", () => {
    for (const c of MARKETING_CURSORS) {
      expect(c.colours).toHaveLength(3);
      for (const h of c.colours) expect(h).toMatch(/^#[0-9a-f]{6}$/i);
      for (const e of c.extras) {
        expect(e.min).toBeLessThan(e.max);
        expect(e.default).toBeGreaterThanOrEqual(e.min);
        expect(e.default).toBeLessThanOrEqual(e.max);
      }
      expect(c.about.length).toBeGreaterThan(30);
    }
  });
  it("gives every pointer a hotspot, except the three followers", () => {
    const without = MARKETING_CURSORS.filter((c) => c.kind === "pointer"
      && !c.hotspot).map((c) => c.id);
    expect(without).toEqual(["figma", "butterfly", "eyes"]);
    for (const c of MARKETING_CURSORS.filter((x) => x.hotspot))
      expect(c.hotspot).toHaveLength(2);
    expect(marketingCursorById("aero-arrow").hotspot).toEqual([0, 0]);
  });
  it("refuses an unknown id", () => {
    expect(() => marketingCursorById("nope")).toThrow(/no such cursor/);
  });
  it("keeps the catalogue in step with the library", () => {
    const rows = marketingCursorCatalogue();
    expect(rows).toHaveLength(MARKETING_CURSORS.length);
    for (const r of rows) expect(r.exports).toEqual(["html", "react",
      "svelte"]);
  });
});

describe("settings schema (the editor's control shape)", () => {
  it("lists colours, size, speed, own controls, dpr and budget", () => {
    const k = marketingCursorSchema("silky").controls.map((c) => c.key);
    expect(k).toEqual(["colour0", "colour1", "colour2", "size", "speed",
      "samples", "width", "smoothing", "glow", "intensity", "maxDpr",
      "budget", "paused"]);
  });
  it("has switches and text controls where a cursor has them", () => {
    const f = marketingCursorSchema("figma").controls;
    expect(f.find((c) => c.key === "name")).toMatchObject(
      { kind: "text", default: "Lina" });
    expect(f.find((c) => c.key === "speedReadout")?.kind).toBe("toggle");
  });
  it("clamps numbers and rejects bad input", () => {
    const s = marketingCursorSchema("rope");
    expect(marketingCursorNormalise(s, { length: 9999 })["length"])
      .toBe(600);
    expect(() => marketingCursorNormalise(s, { nope: 1 }))
      .toThrow(/unknown setting/);
    expect(() => marketingCursorNormalise(s, { colour0: "red" }))
      .toThrow(/bad value/);
    expect(() => marketingCursorNormalise(s, { budget: 1 }))
      .toThrow(/bad value/);
    expect(() => marketingCursorNormalise(s, [])).toThrow(/object/);
    const t = marketingCursorSchema("figma");
    expect(() => marketingCursorNormalise(t, { name: "x".repeat(40) }))
      .toThrow(/bad value/);
  });
  it("defaults equal the schema's defaults for every cursor", () => {
    for (const c of MARKETING_CURSORS) {
      const s = marketingCursorSchema(c);
      expect(marketingCursorNormalise(s, marketingCursorDefaults(s)))
        .toEqual(marketingCursorDefaults(s));
    }
  });
});

describe("the pointer tracker", () => {
  it("measures speed and lets it fall when the pointer stops", () => {
    const t = new MarketingTracker(400, 300);
    t.move(0, 0, 0); t.move(100, 0, 0.1); t.move(200, 0, 0.2);
    expect(t.frame(0.2).speed).toBeGreaterThan(300);
    let f = t.frame(0.2);
    for (let i = 1; i <= 30; i++) f = t.frame(0.2 + i / 60);
    expect(f.speed).toBeLessThan(40);
  });
  it("hands a click over once and times the hold", () => {
    const t = new MarketingTracker(400, 300);
    t.press(10, 20, 1);
    expect(t.frame(1.01).clicks).toEqual([{ x: 10, y: 20 }]);
    const f = t.frame(1.5);
    expect(f.clicks).toEqual([]);
    expect(f.down).toBe(true);
    expect(f.held).toBeCloseTo(0.5, 2);
    t.release();
    expect(t.frame(1.6).held).toBe(0);
  });
  it("forgets press and position when the pointer leaves", () => {
    const t = new MarketingTracker(400, 300);
    t.press(5, 5, 0); t.setHover({ x: 0, y: 0, w: 9, h: 9 });
    t.leave();
    const f = t.frame(0.1);
    expect(f.inside).toBe(false);
    expect(f.down).toBe(false);
  });
});

describe("when the cursor must not run", () => {
  it("names the reason: reduced motion, touch, low power", () => {
    expect(marketingCursorOffReason({ reducedMotion: true }))
      .toBe("reduced-motion");
    expect(marketingCursorOffReason({ coarsePointer: true })).toBe("touch");
    expect(marketingCursorOffReason({ saveData: true })).toBe("low-power");
    expect(marketingCursorOffReason({ hardwareConcurrency: 2 }))
      .toBe("low-power");
    expect(marketingCursorOffReason({ reducedMotion: false })).toBeNull();
  });
});

describe("React", () => {
  it("renders the stage with its children", () => {
    const html = renderToString(createElement(MarketingCursor,
      { id: "silky" }, createElement("p", null, "hello")));
    expect(html).toContain("hello");
    expect(html).toContain("position:relative");
  });
});

describe("catalogue.json", () => {
  it("is the file the generator writes (run `catalogue` after a change)",
    async () => {
      const { readFileSync } = await import("node:fs");
      const file = JSON.parse(readFileSync(new URL("../catalogue.json",
        import.meta.url), "utf8"));
      expect(file.items).toEqual(marketingCursorCatalogue());
      expect(file.count).toBe(MARKETING_CURSORS.length);
    });
});
