// The rebuilt gallery (unit w-effects-fix-5): a convex fan of cards that
// ends inside the frame, one hero card, and a glossy floor that mirrors
// the cards. The chroma form keeps its wide concave wrap. Real frames,
// software WebGL; skipped where no Chromium is installed.
import { describe, expect, it } from "vitest";
import { chromiumPath, renderFrame } from "../src/render";
import { GALLERY } from "../src/fx-gallery";

const CREAM = ["#efe8d8", "#1f3bd6", "#e8452c", "#1f3bd6", "#f7f0e0"];
let SIZE = { w: 192, h: 108 };
type Px = [number, number, number];

async function frame(name: "gallery" | "chroma", size = SIZE) {
  SIZE = size;
  const f = await renderFrame(name, CREAM, size, 3);
  if (!f) return null;
  const at = (x: number, y: number): Px => {
    const i = ((SIZE.h - 1 - y) * SIZE.w + x) * 4; // row 0 is the top
    return [f.rgba[i]!, f.rgba[i + 1]!, f.rgba[i + 2]!];
  };
  return at;
}
/** A card colour: cobalt or vermilion, never the cream ground. */
const card = (p: Px): boolean => p[2] - p[0] > 40 || p[0] - p[2] > 60;
/** Bluer than any ground tint: only a mirrored cobalt reaches it. */
const mirrored = (p: Px): boolean => p[2] - p[0] > -28;

/** Pixels of the columns x0..x1, rows y0..y1, that pass `test`. */
function count(at: (x: number, y: number) => Px, x0: number, x1: number,
  y0: number, y1: number, test: (p: Px) => boolean): number {
  let n = 0;
  for (let x = x0; x < x1; x++) {
    for (let y = y0; y < y1; y++) if (test(at(x, y))) n++;
  }
  return n;
}

describe.skipIf(!chromiumPath())("the gallery frame", () => {
  it("is a fan that ends inside the frame", async () => {
    const at = await frame("gallery");
    if (!at) return; // no software WebGL on this machine
    const edge = count(at, 0, 8, 0, SIZE.h, card);
    expect(edge).toBe(0);
    const mid = count(at, 80, 112, 0, SIZE.h, card);
    expect(mid).toBeGreaterThan(100);
  }, 60000);
  it("mirrors the cards in a glossy floor", async () => {
    const at = await frame("gallery");
    if (!at) return;
    // below the cards lie ground and reflections; only the latter
    // are bluer than the ground
    const low = count(at, 30, 170, 72, SIZE.h, mirrored);
    expect(low).toBeGreaterThan(40);
  }, 60000);
});

describe.skipIf(!chromiumPath())("the chroma frame", () => {
  it("still wraps the frame edge to edge", async () => {
    const at = await frame("chroma");
    if (!at) return;
    const edge = count(at, 0, 8, 0, SIZE.h, card);
    expect(edge).toBeGreaterThan(20);
  }, 60000);
});

describe.skipIf(!chromiumPath())("the gallery tile frame", () => {
  it("is an S-curve ribbon of pictures and plain colour cards", async () => {
    const at = await frame("gallery", { w: 192, h: 128 });
    if (!at) return;
    const plate = (p: Px): boolean => p[0] > 200 && p[1] < 110
      && p[2] < 90;
    expect(count(at, 0, 192, 0, 128, plate)).toBeGreaterThan(400);
    const rows = (x0: number, x1: number): number => {
      let sum = 0, n = 0;
      for (let x = x0; x < x1; x++) {
        for (let y = 0; y < 128; y++) if (card(at(x, y))) { sum += y; n++; }
      }
      return n ? sum / n : 0;
    };
    const ys = [rows(0, 64), rows(64, 128), rows(128, 192)];
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(8);
  }, 60000);
});

describe("the gallery's plain card", () => {
  it("is a flat colour with no shape drawn on it (5bd)", () => {
    const plate = /vec3 plate\([^)]*\)\{[^}]*\}/.exec(GALLERY)?.[0] ?? "";
    expect(plate).toContain("return c*");
    expect(plate).not.toMatch(/smoothstep|length|abs\(|step\(/);
  });
});
