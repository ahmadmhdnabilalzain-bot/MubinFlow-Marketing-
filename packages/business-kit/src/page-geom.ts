// Small geometry helpers on the brand kit's path commands.
import type { Cmd, Identity } from "@payroll/marketing-brand-kit";
export type { Cmd, Identity };

export type Box = { x0: number; y0: number; x1: number; y1: number };

/** Bounding box of the anchor and control points (a safe outer box). */
export function bbox_(cmds: Cmd[]): Box | null {
  let b: Box | null = null;
  const add = (x: number, y: number) => {
    b = b ? { x0: Math.min(b.x0, x), y0: Math.min(b.y0, y),
      x1: Math.max(b.x1, x), y1: Math.max(b.y1, y) }
      : { x0: x, y0: y, x1: x, y1: y };
  };
  for (const c of cmds) {
    if (c.t === "Z") continue;
    add(c.x, c.y);
    if (c.t === "Q") add(c.x1, c.y1);
    if (c.t === "C") { add(c.x1, c.y1); add(c.x2, c.y2); }
  }
  return b;
}
