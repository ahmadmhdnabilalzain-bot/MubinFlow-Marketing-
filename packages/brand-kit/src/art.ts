// Shared art placement for the app icons and avatars: the mark alone,
// centred on a square, with every point of it inside a circle.
import { type Cmd, flatten, place, union, bbox } from "./geometry";
import { layout } from "./lockups";
import { pickMaster, pickVector } from "./masters";
import type { Layer } from "./raster";
import { variantHex, xmlText } from "./svg";
import type { Identity, Variant } from "./types";

const n = (v: number) => String(Math.round(v * 100) / 100);

/** The mark as layers on a `side` square, art radius `rad` * side. */
export function markInCircle(full: Identity, rad: number, side: number,
  v: Variant = "colour", px?: number, vector = false): Layer[] {
  const id = px === undefined ? full : vector ?
    pickVector(full, [px]).identity : pickMaster(full, px).identity;
  const lk = layout(id, "mark");
  const box = union(lk.items.map((i) => bbox(i.cmds)));
  const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
  let far = 0;
  for (const i of lk.items) {
    for (const p of flatten(i.cmds, 24)) {
      for (const [x, y] of p.pts) {
        far = Math.max(far, Math.hypot(x - cx, y - cy));
      }
    }
  }
  const k = (rad * side) / far;
  return lk.items.map((i) => ({
    cmds: place(i.cmds, k, side / 2 - cx * k, side / 2 - cy * k),
    hex: variantHex(full, i.colour, v) }));
}

export const rectPath = (side: number): Cmd[] => [
  { t: "M", x: 0, y: 0 }, { t: "L", x: side, y: 0 },
  { t: "L", x: side, y: side }, { t: "L", x: 0, y: side }, { t: "Z" }];

/** A square SVG of filled paths, in the clean-file style. */
export function squareSvg(title: string, side: number,
  layers: Layer[], toD: (c: Cmd[]) => string): string {
  const paths = layers.map((l) =>
    `<path fill="${l.hex}" d="${toD(l.cmds)}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ` +
    `${n(side)} ${n(side)}" width="${n(side)}" height="${n(side)}" ` +
    `role="img"><title>${xmlText(title)}</title>\n${paths.join("\n")}\n`
    + "</svg>\n";
}
