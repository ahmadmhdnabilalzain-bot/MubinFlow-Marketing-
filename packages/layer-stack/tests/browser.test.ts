// The stack in a real browser (headless Chromium, software WebGL2):
// layers of every kind, blend modes against the reference, sizing,
// masks, effect passes, a plugged-in effect, the still fallback and
// the refusals.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { BLEND_MODES, buildPlan, composite, ensureBuiltins }
  from "../src/index";
import { bundle, chromiumFound, openPage } from "../live/bundle";

ensureBuiltins();
const has = chromiumFound();
let browser: Browser, page: Page;
type Out = { mode: string; reason: string | null; passes: number;
  w: number; h: number; px: number[] };
type Rgb = [number, number, number];

beforeAll(async () => {
  if (!has) return;
  ({ browser, page } = await openPage(await bundle()));
}, 60_000);
afterAll(async () => { await browser?.close(); });

const live = <T,>(fn: string, ...a: unknown[]) =>
  page.evaluate(([f, args]) => (globalThis as unknown as {
    LIVE: Record<string, (...x: unknown[]) => unknown> })
    .LIVE[f as string]!(...(args as unknown[])), [fn, a] as const) as
    Promise<T>;
const run = (d: object, t = 0, o: object = {}) =>
  live<Out>("mount", d, t, o);
const at = (o: { w: number; px: number[] }, x: number, y: number): Rgb =>
  [0, 1, 2].map((i) => o.px[(y * o.w + x) * 4 + i]!) as Rgb;
const near = (a: Rgb, b: Rgb, tol = 3) =>
  a.forEach((v, i) => expect(Math.abs(v - b[i]!)).toBeLessThanOrEqual(tol));
const pic = (name: string) => ({ kind: "image", name });
const solid = (colour: string) =>
  ({ kind: "solid" as const, colour });
const S = (layers: object[], w = 64, h = 64, extra = {}) =>
  ({ width: w, height: h, layers, ...extra });
const QUAD = { TL: [16, 16], TR: [48, 16], BL: [16, 48], BR: [48, 48] };
const RED: Rgb = [255, 0, 0], GREEN: Rgb = [0, 255, 0];
const BLUE: Rgb = [0, 0, 255], YELLOW: Rgb = [255, 255, 0];
const BLACK: Rgb = [0, 0, 0], WHITE: Rgb = [255, 255, 255];

describe.skipIf(!has)("layers and blend modes", () => {
  for (const mode of BLEND_MODES) {
    it(`${mode} on the GPU matches the reference`, async () => {
      const o = await run(S([{ id: "a", source: solid("#336699") },
        { id: "b", source: solid("#cc8844"), blend: mode,
          opacity: 0.7 }], 8, 8));
      expect(o.mode).toBe("webgl");
      const want = composite(mode, [0.2, 0.4, 0.6, 1],
        [0.8, 8 / 15, 4 / 15, 1], 0.7);
      near(at(o, 4, 4), [want[0] * 255, want[1] * 255, want[2] * 255], 3);
    });
  }
  it("keeps the order: the later layer is on top", async () => {
    const o = await run(S([{ id: "a", source: solid("#ff0000") },
      { id: "b", source: solid("#0000ff") }], 8, 8));
    near(at(o, 4, 4), BLUE);
    expect((await run(S([{ id: "a", source: solid("#ff0000") },
      { id: "b", source: solid("#0000ff"), visible: false }], 8, 8)))
      .px.slice(0, 3)).toEqual([255, 0, 0]);
  });
  it("draws image, text and solid together", async () => {
    const o = await run(S([{ id: "p", source: pic("dusk") },
      { id: "t", source: { kind: "text", text: "Dubai", size: 80 },
        sizing: { fit: "none" } },
      { id: "s", source: solid("#ff7a1a"), blend: "screen",
        opacity: 0.2 }], 320, 180));
    expect(o.mode).toBe("webgl");
    expect(o.passes).toBe(buildPlan({ width: 1, height: 1, layers: [
      { id: "a", source: solid("#000"), }, { id: "b", source: solid(
        "#000") }, { id: "c", source: solid("#000") }] }).passes);
  });
});

describe.skipIf(!has)("sizing", () => {
  const one = (sizing: object, w = 64, h = 64) => run(S([
    { id: "q", source: pic("quad"), sizing }], w, h));
  it("cover keeps every quarter on its own side (no flip)", async () => {
    const o = await one({ fit: "cover" });
    near(at(o, ...QUAD.TL as [number, number]), RED);
    near(at(o, ...QUAD.TR as [number, number]), GREEN);
    near(at(o, ...QUAD.BL as [number, number]), BLUE);
    near(at(o, ...QUAD.BR as [number, number]), YELLOW);
  });
  it("none with scale 0.5 leaves a centred box", async () => {
    const o = await one({ fit: "none", scale: 0.5 });
    near(at(o, 24, 24), RED); near(at(o, 40, 40), YELLOW);
    near(at(o, 4, 4), BLACK); near(at(o, 60, 60), BLACK);
  });
  it("offset moves the box by a fraction of the canvas", async () => {
    const o = await one({ fit: "none", scale: 0.5, offset: [0.25, 0] });
    near(at(o, 40, 24), RED); near(at(o, 56, 24), GREEN);
    near(at(o, 8, 24), BLACK);
  });
  it("rotation turns the picture", async () => {
    const o = await one({ fit: "cover", rotation: 180 });
    near(at(o, 16, 16), YELLOW); near(at(o, 48, 48), RED);
  });
  it("contain letterboxes, cover crops", async () => {
    const c = await one({ fit: "contain" }, 128, 64);
    near(at(c, 8, 32), BLACK); near(at(c, 48, 16), RED);
    const v = await one({ fit: "cover" }, 128, 64);
    near(at(v, 16, 16), RED); near(at(v, 112, 16), GREEN);
    near(at(v, 16, 48), BLUE);
  });
  it("fill stretches the picture to the canvas", async () => {
    const o = await one({ fit: "fill" }, 128, 64);
    near(at(o, 100, 50), YELLOW); near(at(o, 30, 10), RED);
  });
});

describe.skipIf(!has)("masks", () => {
  const masked = (mask: object) => run(S([
    { id: "w", source: solid("#ffffff"), mask }]));
  it("an alpha mask keeps the opaque half", async () => {
    const o = await masked({ source: pic("half") });
    near(at(o, 16, 32), WHITE); near(at(o, 48, 32), BLACK);
  });
  it("invert keeps the other half", async () => {
    const o = await masked({ source: pic("half"), invert: true });
    near(at(o, 16, 32), BLACK); near(at(o, 48, 32), WHITE);
  });
  it("a luma mask follows brightness", async () => {
    const o = await masked({ source: pic("ramp"), mode: "luma" });
    const [a, b, c] = [8, 32, 56].map((x) => at(o, x, 32)[0]);
    expect(a!).toBeLessThan(40);
    expect(b!).toBeGreaterThan(90); expect(b!).toBeLessThan(170);
    expect(c!).toBeGreaterThan(200);
  });
  it("a layer after a masked one still draws (no stale mask unit)",
    async () => {
      const o = await run(S([{ id: "m", source: solid("#ffffff"),
        mask: { source: pic("half") } },
      { id: "c", source: solid("#ff0000"), sizing: { fit: "none",
        scale: 0.25 } },
      { id: "d", source: solid("#0000ff"), sizing: { fit: "none",
        scale: 0.1 } }]));
      near(at(o, 28, 28), RED); near(at(o, 32, 32), BLUE);
    });
  it("a mask can be sized on its own", async () => {
    const o = await masked({ source: pic("half"),
      sizing: { fit: "none", scale: 0.5, offset: [0.25, 0] } });
    // the mask is a 32px box over x 32..64; its left half is x 32..48
    near(at(o, 40, 32), WHITE); near(at(o, 56, 32), BLACK);
    near(at(o, 8, 32), BLACK);
  });
});

describe.skipIf(!has)("effect passes in ping-pong buffers", () => {
  const fx = (effects: object[]) => run(S([
    { id: "q", source: pic("quad"), effects }]));
  it("grayscale takes the colour out", async () => {
    const o = await fx([{ id: "grayscale" }]);
    const [r, g, b] = at(o, 16, 16);
    expect(Math.abs(r - 54)).toBeLessThanOrEqual(2);
    expect(Math.abs(r - g) + Math.abs(g - b)).toBeLessThanOrEqual(2);
  });
  it("invert once, and twice (two passes) comes back", async () => {
    near(at(await fx([{ id: "invert" }]), 16, 16), [0, 255, 255]);
    const o = await fx([{ id: "invert" }, { id: "invert" }]);
    near(at(o, 16, 16), RED); near(at(o, 48, 48), YELLOW);
  });
  it("tint, with a colour param", async () => {
    const o = await fx([{ id: "tint", params: { colour: "#00ff00" } }]);
    near(at(o, 16, 16), BLACK); near(at(o, 48, 48), GREEN);
  });
  it("a two-pass blur softens the edge only", async () => {
    const o = await run(S([{ id: "m", source: solid("#ffffff"),
      mask: { source: pic("half") },
      effects: [{ id: "blur", params: { radius: 8 } }] }]));
    expect(at(o, 8, 32)[0]).toBeGreaterThan(240);
    const edge = at(o, 31, 32)[0];
    expect(edge).toBeGreaterThan(60); expect(edge).toBeLessThan(210);
    expect(at(o, 60, 32)[0]).toBeLessThan(5);
    expect(o.passes).toBe(buildPlan({ width: 1, height: 1, layers: [
      { id: "m", source: solid("#fff"), effects: [{ id: "blur" }] }] })
      .passes);
  });
  it("runs a mix of one and two pass effects in order", async () => {
    const o = await fx([{ id: "grayscale" }, { id: "blur" },
      { id: "invert" }]);
    expect(o.mode).toBe("webgl");
    expect(o.passes).toBe(7); // clear, layer, 1+2+1 effect, composite
  });
  it("runs an effect plugged in from outside the package", async () => {
    await live("addFlipRed");
    near(at(await fx([{ id: "page-red-swap" }]), 16, 16), BLUE);
  });
  it("effects are per layer: a clean layer above stays clean", async () => {
    const o = await run(S([{ id: "q", source: pic("quad"),
      effects: [{ id: "grayscale" }] },
    { id: "c", source: solid("#ff0000"), sizing: { fit: "none",
      scale: 0.25 } }]));
    near(at(o, 32, 32), RED);
    expect(at(o, 16, 16)[0]).toBe(at(o, 16, 16)[1]);
  });
});

describe.skipIf(!has)("moving pictures and text", () => {
  it("shows text, Latin and Arabic", async () => {
    for (const text of ["Dubai", "دبي"]) {
      const o = await run(S([{ id: "t", source: { kind: "text", text,
        size: 70 }, sizing: { fit: "none" } }], 320, 160));
      let lit = 0;
      for (let i = 0; i < o.px.length; i += 4) if (o.px[i]! > 200) lit++;
      expect(lit).toBeGreaterThan(300);
      expect(lit).toBeLessThan(o.px.length / 4 / 2);
    }
  });
  it("a very long line of text still shows (GPU texture limit)", async () => {
    const o = await run(S([{ id: "t", source: { kind: "text",
      text: "WWWW ".repeat(150), size: 96, colour: "#ffffff" },
    sizing: { fit: "fill" } }], 256, 64));
    expect(o.mode).toBe("webgl");
    let lit = 0;
    for (let i = 0; i < o.px.length; i += 4) lit += o.px[i]!;
    expect(lit).toBeGreaterThan(2000);
  });
  it("Arabic text, right to left, is centred and inside its canvas",
    async () => {
      const o = await run(S([{ id: "t", source: { kind: "text",
        text: "مرحبا بكم في دبي\nسوق الذهب", size: 40, dir: "rtl" },
      sizing: { fit: "none" } }], 256, 128));
      let lit = 0, minX = 999, maxX = -1;
      for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++)
        if (o.px[(y * 256 + x) * 4]! > 40) { lit++; minX = Math.min(minX, x);
          maxX = Math.max(maxX, x); }
      expect(lit).toBeGreaterThan(300);
      expect(Math.abs((minX + maxX) / 2 - 128)).toBeLessThan(12);
    });
  it("a video layer follows the video", async () => {
    expect(await live<boolean>("loadMovie")).toBe(true);
    const d = S([{ id: "v", source: { kind: "video", name: "movie" } }]);
    const a = await run(d);
    await page.waitForTimeout(500);
    const b = await run(d);
    let moved = 0, lit = 0;
    for (let i = 0; i < a.px.length; i++) moved += Math.abs(a.px[i]!
      - b.px[i]!);
    for (let i = 0; i < a.px.length; i += 4) lit += a.px[i + 2]!;
    expect(lit).toBeGreaterThan(0);
    expect(moved).toBeGreaterThan(2000);
  });
});

describe.skipIf(!has)("a canvas layer (a 3D scene is one)", () => {
  const cv = (size = 64) => ({ id: "c", source:
    { kind: "canvas", name: "pulse", size } });
  const sumDiff = (a: Out, b: Out) => a.px.reduce((n, v, i) =>
    n + Math.abs(v - b.px[i]!), 0);
  it("is repainted at every frame, with the frame's time", async () => {
    const a = await run(S([cv()]), 0);
    const later = await live<{ px: number[]; painted: number }>("redraw", 1);
    expect(later.painted).toBe(1);
    expect(sumDiff(a, { ...a, px: later.px })).toBeGreaterThan(2000);
    expect((await live<{ painted: number }>("redraw", 2)).painted).toBe(1);
  });
  it("takes an effect: a blur softens the canvas's edge", async () => {
    const sharp = await run(S([cv()]));
    const soft = await run(S([{ ...cv(), effects: [{ id: "blur",
      params: { radius: 6 } }] }]));
    expect(sharp.mode).toBe("webgl");
    expect(soft.passes).toBeGreaterThan(sharp.passes);
    expect(sumDiff(sharp, soft)).toBeGreaterThan(1500);
    // the square starts at x=4: past the sharp edge the blur has bled
    expect(at(sharp, 2, 32)[0]).toBeLessThan(40);
    expect(at(soft, 2, 32)[0]).toBeGreaterThan(at(sharp, 2, 32)[0] + 4);
  });
  it("without WebGL, the still draws the canvas as it is", async () => {
    const o = await run(S([cv()]), 0, { forceStill: true });
    expect(o.mode).toBe("still");
    near(at(o, 12, 32), WHITE, 4);
  });
  it("a canvas with no size yet is refused in words", async () => {
    const o = await run(S([{ id: "c", source: { kind: "canvas",
      canvas: { width: 0, height: 0 } } }]));
    expect(o.mode).toBe("refused");
    expect(o.reason).toMatch(/canvas has no size/);
  });
});

describe.skipIf(!has)("still fallback and refusals", () => {
  const stack = S([{ id: "q", source: pic("quad") }]);
  it("forceStill draws the layers without WebGL", async () => {
    const o = await run(stack, 0, { forceStill: true });
    expect(o.mode).toBe("still");
    expect(o.reason).toMatch(/switched off/);
    near(at(o, 16, 16), RED); near(at(o, 48, 48), YELLOW);
  });
  it("no WebGL2 at all gives a still, with the reason", async () => {
    const o = await live<Out>("mountNoGl", stack, 0);
    expect(o.mode).toBe("still");
    expect(o.reason).toMatch(/not available/);
    near(at(o, 48, 16), GREEN); near(at(o, 16, 48), BLUE);
  });
  it("says that effects are left out of a still", async () => {
    const o = await run(S([{ id: "q", source: pic("quad"),
      effects: [{ id: "invert" }] }]), 0, { forceStill: true });
    expect(o.reason).toMatch(/effects are not drawn/);
  });
  it("a still keeps blend, opacity and mask", async () => {
    const o = await run(S([{ id: "a", source: solid("#336699") },
      { id: "b", source: solid("#cc8844"), blend: "multiply",
        opacity: 0.7 }], 8, 8), 0, { forceStill: true });
    const want = composite("multiply", [0.2, 0.4, 0.6, 1],
      [0.8, 8 / 15, 4 / 15, 1], 0.7);
    near(at(o, 4, 4), want.slice(0, 3).map((v) => v * 255) as Rgb, 5);
    const m = await run(S([{ id: "w", source: solid("#ffffff"),
      mask: { source: pic("half") } }]), 0, { forceStill: true });
    near(at(m, 16, 32), WHITE); near(at(m, 48, 32), BLACK);
  });
  it("a canvas already on WebGL is replaced for the still", async () => {
    const o = await live<{ mode: string; replaced: boolean;
      attached: boolean; px: number[] }>("mountAfterGl", stack);
    expect(o.mode).toBe("still");
    expect(o.replaced).toBe(true);
    expect(o.px.length).toBe(64 * 64 * 4);
  });
  it("the replacing canvas keeps the old one's attributes", async () => {
    const o = await live<{ id: string; cls: string; style: string;
      label: string; lost: boolean }>("mountAfterGl", stack);
    expect(o.id).toBe("hero");
    expect(o.cls).toBe("banner wide");
    expect(o.style).toContain("border");
    expect(o.label).toBe("Dubai");
  });
  it("lets go of the WebGL context of the canvas it replaced", async () => {
    const o = await live<{ lost: boolean }>("mountAfterGl", stack);
    expect(o.lost).toBe(true);
  });
  it("a plugged-in effect that does not compile gives a still", async () => {
    const o = await live<{ threw: string | null; mode: string;
      reason: string; px: number[] }>("mountBroken", S([
      { id: "a", source: solid("#ff0000"),
        effects: [{ id: "page-broken" }] }], 8, 8));
    expect(o.threw).toBeNull();
    expect(o.mode).toBe("still");
    expect(o.reason).toMatch(/WebGL2 failed: shader failed/);
    expect(o.px.length).toBe(8 * 8 * 4);
  });
  it("dispose gives back every GL object it made, twice over", async () => {
    const o = await live<{ mode: string; made: Record<string, number>;
      gone: Record<string, number> }>("mountDispose", S([
      { id: "a", source: pic("quad"), mask: { source: pic("half") },
        effects: [{ id: "blur" }, { id: "invert" }] },
      { id: "b", source: { kind: "text", text: "دبي" } }]));
    expect(o.mode).toBe("webgl");
    for (const k of ["Texture", "Program", "Framebuffer", "Shader"])
      expect(o.gone[k], k).toBe(o.made[k]);
  });
  it("a stack over a limit is refused with a reason", async () => {
    const many = Array.from({ length: 17 }, (_, i) =>
      ({ id: `l${i}`, source: solid("#000000") }));
    const o = await run(S(many));
    expect(o.mode).toBe("refused");
    expect(o.reason).toMatch(/17 layers; at most 16/);
    expect(o.px).toEqual([]);
  });
});
