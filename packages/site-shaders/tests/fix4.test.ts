// w-effects-fix-4: the star portal and the tunnel, rebuilt (LEDGER 4nh).
// Rules kept by their looks, drawn in software WebGL: the tunnel's cards
// float on the palette's ground and leave it open between them; the star
// is a lit core in a dark field with a floor that holds its reflection;
// and each moves visibly between two stills 0.7 s apart.
import { describe, expect, it } from "vitest";
import { chromiumPath, renderFrame } from "../src/render";

const has = chromiumPath() !== null;
const W = 120, H = 90;
const GROUND = [204, 51, 102];
const TUNNEL = ["#cc3366", "#1f3bd6", "#e8452c", "#1f3bd6", "#f7f0e0"];
const STAR = ["#10151c", "#232b36", "#f7c948", "#aeb7c4", "#f4f6f8"];
type F = { width: number; height: number; rgba: number[] };
const px = (f: F, x: number, y: number) => {
  // rows are bottom-up in the readback; y here counts from the top
  const i = ((f.height - 1 - y) * f.width + x) * 4;
  return [f.rgba[i]!, f.rgba[i + 1]!, f.rgba[i + 2]!];
};
const lum = (c: number[]) => (.299 * c[0]! + .587 * c[1]! + .114 * c[2]!)
  / 255;
const gap = (a: number[], b: number[]) => Math.max(...a.map((v, i) =>
  Math.abs(v - b[i]!)));
const draw = async (name: "star" | "tunnel", hexes: string[], t: number,
  w = W, h = H) => (await renderFrame(name, hexes, { w, h }, t))!;

describe.skipIf(!has)("the tunnel floats its cards on the ground", () => {
  it("shows the palette's ground at the top of the frame", async () => {
    const f = await draw("tunnel", TUNNEL, 2);
    const top = [0, 1, 2].map((i) => px(f, W / 2 + i * 3 - 3, 2));
    for (const c of top) expect(gap(c, GROUND)).toBeLessThan(45);
  }, 120_000);
  it("leaves the ground open between the cards", async () => {
    const f = await draw("tunnel", TUNNEL, 2);
    let open = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (gap(px(f, x, y), GROUND) < 40) open++;
    }
    const share = open / (W * H);
    expect(share).toBeGreaterThan(.2);
    expect(share).toBeLessThan(.85);
  }, 120_000);
  it("moves visibly between two stills 0.7 s apart", async () => {
    const a = await draw("tunnel", TUNNEL, 2);
    const b = await draw("tunnel", TUNNEL, 2.7);
    let d = 0;
    for (let i = 0; i < a.rgba.length; i++) d += Math.abs(
      a.rgba[i]! - b.rgba[i]!);
    expect(d / a.rgba.length).toBeGreaterThan(2);
  }, 120_000);
});

describe.skipIf(!has)("the star portal is a lit core in the dark", () => {
  // a portrait stage, as the star is shown in
  const w = 140, h = 230;
  it("has its brightest light at the core, dark in the corners",
    async () => {
      const f = await draw("star", STAR, 2.5, w, h);
      const core = Math.max(...[-2, 0, 2].flatMap((dy) => [-2, 0, 2].map(
        (dx) => lum(px(f, w / 2 + dx, Math.round(h * .5) + dy)))));
      expect(core).toBeGreaterThan(.55);
      for (const [x, y] of [[4, 4], [w - 5, 4]] as const) {
        expect(lum(px(f, x, y))).toBeLessThan(.12);
      }
    }, 120_000);
  it("holds a reflection of the glass in its floor", async () => {
    const f = await draw("star", STAR, 2.5, w, h);
    // the horizon sits at row 141 of 230; below it a smooth glow alone
    // has no fine structure along a row, a mirrored slab of glass has
    let rough = 0, n = 0;
    for (let y = 147; y < 185; y++) for (let x = 36; x < w - 36; x++) {
      rough += Math.abs(lum(px(f, x - 1, y)) - 2 * lum(px(f, x, y))
        + lum(px(f, x + 1, y)));
      n++;
    }
    expect(rough / n).toBeGreaterThan(.03);
  }, 120_000);
  it("moves visibly between two stills 0.7 s apart", async () => {
    const a = await draw("star", STAR, 2, w, h);
    const b = await draw("star", STAR, 2.7, w, h);
    let d = 0;
    for (let i = 0; i < a.rgba.length; i++) d += Math.abs(
      a.rgba[i]! - b.rgba[i]!);
    expect(d / a.rgba.length).toBeGreaterThan(1.2);
  }, 120_000);
});
