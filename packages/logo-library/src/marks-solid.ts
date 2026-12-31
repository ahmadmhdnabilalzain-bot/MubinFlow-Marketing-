// Marks that suggest solids: cubes, stacked planes and a spire.
import { line, n, part, path, poly, polar, stroke, type P }
  from "./kit";
import type { MarketingMark } from "./types";

const HEX = (r: number): P[] => Array.from({ length: 6 }, (_, i) =>
  polar(50, 50, r, -90 + i * 60));
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t];

/** An edge drawn only near its two ends. */
function ends(a: P, b: P, w: number, c: string, t = 0.3): string {
  return line(a, mix(a, b, t), w, c) + line(b, mix(b, a, t), w, c);
}

const hexCube: MarketingMark = { id: "hex-cube", name: "Hex cube",
  family: "solid", motion: "turn", rows: ["hex-cube"],
  about: "A hexagon with a cube folded inside it.",
  roles: ["top", "left", "right"], colours: ["#93c5fd", "#3b82f6", "#1e40af"],
  size: [100, 100], draw: (c) => {
    const h = HEX(26), ctr: P = [50, 50];
    return stroke(`M${HEX(44).map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}Z`,
      c[1]!, 5) + part(0, poly([h[5]!, h[0]!, h[1]!, ctr], c[0]!))
      + part(1, poly([h[5]!, ctr, h[3]!, h[4]!], c[1]!))
      + part(2, poly([ctr, h[1]!, h[2]!, h[3]!], c[2]!));
  } };

const spire: MarketingMark = { id: "spire", name: "Spire",
  family: "solid", motion: "rise", rows: ["blue-spire"],
  about: "A symmetric spire with curved arms, like a tuning fork.",
  roles: ["spire", "arms"], colours: ["#2563eb", "#60a5fa"],
  size: [100, 100], draw: (c) => path("M50 4L60 70V94H40V70Z", c[0]!)
    + part(1, path("M40 60C22 60 14 44 14 24H26C26 38 32 46 40 46Z", c[1]!))
    + part(2, path("M60 60C78 60 86 44 86 24H74C74 38 68 46 60 46Z",
      c[1]!)) };

export const SOLID: MarketingMark[] = [hexCube,
  spire];

