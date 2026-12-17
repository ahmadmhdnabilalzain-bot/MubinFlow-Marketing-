// The misuse page: what not to do to the lockup. Every example is its
// own SVG whose viewBox is computed from the transformed artwork
// (with the shadow's reach), so no example can ever be cut off.
import { type Box, type Cmd, bbox, mapPoints, toD, union } from "./geometry";
import type { Lockup } from "./lockups";
import { hexOf, lockupSvg } from "./svg";
import type { Identity } from "./types";

export type Cell = { label: string; svg: string; art: Box;
  view: [number, number, number, number] };

type Xf = (x: number, y: number) => [number, number];
type Ex = { label: string; xf?: Xf; colour?: string; shadow?: boolean;
  ground?: "busy" | "pale"; tight?: boolean };

const rot = (deg: number, cx: number, cy: number): Xf => (x, y) => {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s +
    (y - cy) * c];
};

const n = (v: number) => String(Math.round(v * 100) / 100);

/** True when the artwork lies inside the view box (a cell never clips). */
export const clipFree = (c: Cell): boolean => {
  const [x, y, w, h] = c.view, e = 0.01;
  return c.art.x0 >= x - e && c.art.y0 >= y - e &&
    c.art.x1 <= x + w + e && c.art.y1 <= y + h + e;
};

export function misuseCells(id: Identity, lk: Lockup): Cell[] {
  const c = lk.content, cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2;
  const base = lk.items.map((i) => i.cmds);
  const exs: Ex[] = [
    { label: "stretch it", xf: (x, y) => [cx + (x - cx) * 1.6, y] },
    { label: "squash it", xf: (x, y) => [x, cy + (y - cy) * 0.55] },
    { label: "rotate it", xf: rot(-14, cx, cy) },
    { label: "add a shadow", shadow: true },
    { label: "recolour it outside the palette", colour: "#FF00AA" },
    { label: "set it on a busy ground", ground: "busy" },
    { label: "set it in a colour that fades into the ground",
      ground: "pale" },
    { label: "crowd it: keep the clear space", tight: true },
  ];
  return exs.map((e, i) => cell(id, lk, base, e, i));
}

function cell(id: Identity, lk: Lockup, base: Cmd[][], e: Ex,
  i: number): Cell {
  const m = lk.height * 0.22, sh = e.shadow ? { dx: 5, dy: 5, sd: 3 } : null;
  const moved = base.map((b) => e.xf ? mapPoints(b, e.xf) : b);
  const art0 = union(moved.map(bbox));
  const art: Box = sh ? { ...art0, x1: art0.x1 + sh.dx + sh.sd * 3,
    y1: art0.y1 + sh.dy + sh.sd * 3, x0: art0.x0 - sh.sd * 3,
    y0: art0.y0 - sh.sd * 3 } : art0;
  const pad = e.tight ? 0 : m;
  const view: [number, number, number, number] = [art.x0 - pad,
    art.y0 - pad, art.x1 - art.x0 + 2 * pad, art.y1 - art.y0 + 2 * pad];
  const ink = hexOf(id, id.ink), paper = hexOf(id, id.paper);
  const bg = e.ground === "busy" ? `<defs><pattern id="b${i}" width="14" ` +
    `height="14" patternUnits="userSpaceOnUse" patternTransform=` +
    `"rotate(45)"><rect width="7" height="14" fill="${ink}"/>` +
    `<rect x="7" width="7" height="14" fill="${paper}"/></pattern></defs>` +
    `<rect x="${n(view[0])}" y="${n(view[1])}" width="${n(view[2])}" ` +
    `height="${n(view[3])}" fill="url(#b${i})"/>` : "";
  const defs = sh ? `<defs><filter id="s${i}" x="-20%" y="-20%" ` +
    `width="150%" height="150%"><feDropShadow dx="${sh.dx}" dy="${sh.dy}" ` +
    `stdDeviation="${sh.sd}" flood-color="#000"/></filter></defs>` : "";
  const fill = (k: number) => e.ground === "pale" ?
    mix(paper, 0.07) : e.colour ?? hexOf(id, lk.items[k]!.colour);
  const paths = moved.map((cm, k) => `<path fill="${fill(k)}" d="` +
    `${toD(cm)}"/>`).join("");
  const k = lk.content;
  const frame = e.tight ? `<rect x="${n(k.x0)}" y="${n(k.y0)}" ` +
    `width="${n(k.x1 - k.x0)}" height="${n(k.y1 - k.y0)}" fill="none" ` +
    `stroke="#C00" stroke-width="${n(lk.height / 60)}"/>` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.map(n)
    .join(" ")}" role="img"><title>Do not ${e.label}</title>${defs}${bg}` +
    `<g${sh ? ` filter="url(#s${i})"` : ""}>${paths}</g>${frame}</svg>`;
  return { label: e.label, svg, art, view };
}

// A pale tint of the paper colour toward mid-grey, for the faded example.
const mix = (paper: string, t: number): string => {
  const v = parseInt(paper.slice(1), 16);
  const ch = [v >> 16 & 255, v >> 8 & 255, v & 255].map((q) =>
    Math.round(q + (128 - q) * t).toString(16).padStart(2, "0"));
  return "#" + ch.join("").toUpperCase();
};

/** The plain lockup, for a "do" beside the "do not" examples. */
export const doCell = (id: Identity, lk: Lockup): string =>
  lockupSvg(id, lk, "colour").replace(/ width="[^"]*" height="[^"]*"/, "")
    .replace(/<\?xml[^>]*>/, "");
