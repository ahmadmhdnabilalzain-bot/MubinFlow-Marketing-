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

const openCube: MarketingMark = { id: "open-cube", name: "Open cube",
  family: "solid", motion: "pop", rows: ["open-cube"],
  about: "A cube drawn only by its corners, with arrows pointing outward.",
  roles: ["edge", "arrow"], colours: ["#2563eb", "#93c5fd"],
  size: [100, 100], draw: (c) => {
    const h = HEX(36), ctr: P = [50, 50];
    const edges: [P, P][] = [...h.map((p, i): [P, P] => [p, h[(i + 1) % 6]!]),
      [ctr, h[1]!], [ctr, h[3]!], [ctr, h[5]!]];
    const arrows = [0, 2, 4].map((i) => {
      const a = polar(50, 50, 46, -90 + i * 60), b = polar(50, 50, 52,
        -90 + i * 60);
      return part(i, line(a, b, 3.6, c[1]!));
    });
    return edges.map(([a, b], i) => part(i % 4, ends(a, b, 5, c[0]!)))
      .join("") + arrows.join("");
  } };

const wireCube: MarketingMark = { id: "wire-cube", name: "Wire cube",
  family: "solid", motion: "draw", rows: ["wire-cube"],
  about: "An open wireframe cube with rounded lines.",
  roles: ["front", "back"], colours: ["#2563eb", "#93c5fd"],
  size: [100, 100], draw: (c) => {
    const f = (x: number, y: number): P => [x, y];
    const a = f(18, 40), b = f(58, 40), cc = f(58, 82), d = f(18, 82);
    const e = f(a[0] + 24, a[1] - 22), g = f(b[0] + 24,
      b[1] - 22), h = f(cc[0] + 24, cc[1] - 22), k = f(d[0] + 24, d[1] - 22);
    const back = [[e, g], [g, h], [h, k], [k, e], [d, k]] as [P, P][];
    const front = [[a, b], [b, cc], [cc, d], [d, a], [a, e], [b, g],
      [cc, h]] as [P, P][];
    return back.map(([p, q]) => line(p, q, 5, c[1]!)).join("")
      + front.map(([p, q], i) => part(i % 3, line(p, q, 5.6, c[0]!)))
        .join("");
  } };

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

const planeStack: MarketingMark = { id: "plane-stack", name: "Plane stack",
  family: "solid", motion: "rise", rows: ["stacked-planes"],
  about: "Angular planes stack on one another to give depth.",
  roles: ["top", "mid", "base"], colours: ["#60a5fa", "#2563eb", "#1e3a8a"],
  size: [100, 100], draw: (c) => [[60, 2], [40, 1], [20, 0]].map(([y, k], i) =>
    part(i, poly([[50, y! - 8 + 18], [92, y! + 10 + 4], [50, y! + 28 + 4],
      [8, y! + 14]], c[2 - k!]!))).join("") };

const spire: MarketingMark = { id: "spire", name: "Spire",
  family: "solid", motion: "rise", rows: ["blue-spire"],
  about: "A symmetric spire with curved arms, like a tuning fork.",
  roles: ["spire", "arms"], colours: ["#2563eb", "#60a5fa"],
  size: [100, 100], draw: (c) => path("M50 4L60 70V94H40V70Z", c[0]!)
    + part(1, path("M40 60C22 60 14 44 14 24H26C26 38 32 46 40 46Z", c[1]!))
    + part(2, path("M60 60C78 60 86 44 86 24H74C74 38 68 46 60 46Z",
      c[1]!)) };

export const SOLID: MarketingMark[] = [openCube, wireCube, hexCube,
  planeStack, spire];

