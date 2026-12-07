// Mark shapes on the designer's grid become path commands.
import { type Cmd, parsePath } from "./geometry";

export type ShapeSpec = { fill: string } & (
  | { d: string }
  | { rect: [number, number, number, number] }
  | { circle: [number, number, number] }
  | { polygon: [number, number][] }
);

const K = 0.5522847498;

function circle(cx: number, cy: number, r: number): Cmd[] {
  const k = r * K;
  return [
    { t: "M", x: cx + r, y: cy },
    { t: "C", x1: cx + r, y1: cy + k, x2: cx + k, y2: cy + r,
      x: cx, y: cy + r },
    { t: "C", x1: cx - k, y1: cy + r, x2: cx - r, y2: cy + k,
      x: cx - r, y: cy },
    { t: "C", x1: cx - r, y1: cy - k, x2: cx - k, y2: cy - r,
      x: cx, y: cy - r },
    { t: "C", x1: cx + k, y1: cy - r, x2: cx + r, y2: cy - k,
      x: cx + r, y: cy },
    { t: "Z" },
  ];
}

export function shapeToCmds(s: ShapeSpec): Cmd[] {
  if ("d" in s) return parsePath(s.d);
  if ("circle" in s) return circle(...s.circle);
  if ("rect" in s) {
    const [x, y, w, h] = s.rect;
    return [{ t: "M", x, y }, { t: "L", x: x + w, y },
      { t: "L", x: x + w, y: y + h }, { t: "L", x, y: y + h }, { t: "Z" }];
  }
  const pts = s.polygon;
  if (pts.length < 3) throw new Error("a polygon needs three points");
  return [...pts.map(([x, y], i): Cmd =>
    ({ t: i === 0 ? "M" : "L", x, y })), { t: "Z" }];
}
