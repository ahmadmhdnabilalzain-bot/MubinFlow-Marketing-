// A page is a list of filled outlines in points, y down. Writers turn
// it into PDF operators; checks read the same list.
import { type Cmd, type Identity, bbox_ } from "./page-geom";
import type { Item } from "./typeset";
import { colourOf, lockupFor } from "./design";
import { place } from "@payroll/marketing-brand-kit";
import type { Lang } from "./types";

/** `deco` is background art drawn after the ground (items[0]) and clipped
 * to `clip` (x, y, w, h), so a pattern that runs past the bleed never
 * reaches the slug where the printer's marks are. */
export type Page = { w: number; h: number; items: Item[]; deco?: Item[];
  clip?: [number, number, number, number] };

export const MM = 72 / 25.4;
export const mm = (v: number): number => v * MM;

export function rect(x: number, y: number, w: number, h: number,
  hex: string): Item {
  const c: Cmd[] = [{ t: "M", x, y }, { t: "L", x: x + w, y },
    { t: "L", x: x + w, y: y + h }, { t: "L", x, y: y + h }, { t: "Z" }];
  return { cmds: c, hex };
}

/** The identity's own lockup, scaled to a height; never redrawn.
 * `reversed` is the light colour for a dark ground: the wordmark and
 * the largest mark shape take it, and any other mark shape keeps the
 * brand's accent, so a mark never goes blank (a square with a round
 * hole knocked out of it). */
export function lockupItems(id: Identity, lang: Lang, x: number, y: number,
  height: number, reversed?: string, rightEdge = false, mono = false):
  { items: Item[]; width: number } {
  const lk = lockupFor(id, lang);
  const k = height / lk.height;
  const at = rightEdge ? x - lk.width * k : x;
  const marks = lk.items.filter((i) => i.part === "mark");
  const area = (i: typeof marks[number]) => {
    const b = bbox_(i.cmds)!;
    return (b.x1 - b.x0) * (b.y1 - b.y0);
  };
  const big = marks.reduce<typeof marks[number] | undefined>(
    (m, i) => !m || area(i) > area(m) ? i : m, undefined);
  const accent = id.palette.find((c) => c.role === "accent") ??
    id.palette.find((c) => c.role === "secondary");
  const items = lk.items.map((i) => ({
    cmds: place(i.cmds, k, at, y),
    hex: reversed === undefined ? colourOf(id, i.colour) :
      i.part === "mark" && i !== big && accent && !mono ?
      accent.hex.toUpperCase() :
        reversed }));
  return { items, width: lk.width * k };
}

const f = (v: number) => (Math.round(v * 1000) / 1000).toString();

export const rgbOp = (hex: string): string => {
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
  return `${f(n(1))} ${f(n(3))} ${f(n(5))} rg`;
};

export function opsOf(cmds: Cmd[]): string {
  const out: string[] = [];
  let px = 0, py = 0;
  for (const c of cmds) {
    if (c.t === "Z") out.push("h");
    else if (c.t === "M") out.push(`${f(c.x)} ${f(c.y)} m`);
    else if (c.t === "L") out.push(`${f(c.x)} ${f(c.y)} l`);
    else if (c.t === "Q") {
      out.push(`${f(px + (2 / 3) * (c.x1 - px))} ` +
        `${f(py + (2 / 3) * (c.y1 - py))} ` +
        `${f(c.x + (2 / 3) * (c.x1 - c.x))} ` +
        `${f(c.y + (2 / 3) * (c.y1 - c.y))} ${f(c.x)} ${f(c.y)} c`);
    } else {
      out.push(`${f(c.x1)} ${f(c.y1)} ${f(c.x2)} ${f(c.y2)} ` +
        `${f(c.x)} ${f(c.y)} c`);
    }
    if (c.t !== "Z") { px = c.x; py = c.y; }
  }
  return out.join("\n");
}

/** Page content, y flipped so the page reads top to bottom. */
export function pageOps(p: Page): string {
  const fill = (i: Item) => `${rgbOp(i.hex)}\n${opsOf(i.cmds)}\nf`;
  const [first, ...rest] = p.items;
  const deco = p.deco?.length ? ["q", ...(p.clip ? [`${p.clip.map(f)
    .join(" ")} re W n`] : []), ...p.deco.map(fill), "Q"] : [];
  return [`1 0 0 -1 0 ${f(p.h)} cm`, ...(first ? [fill(first)] : []),
    ...deco, ...rest.map(fill)].join("\n");
}

export const extent = (p: Page) => bbox_(p.items.flatMap((i) => i.cmds));
