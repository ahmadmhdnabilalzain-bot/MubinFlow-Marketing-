// The safe zone of a placement, read from delivery-profiles, as a
// rectangle on a picture of the delivered size. The margins a profile
// holds are fractions of the height (top, bottom) and of the width
// (left, right), or pixels.
import { getProfile } from "@payroll/marketing-delivery-profiles";
import type { Box, Element, Finding, Rect } from "./safe-types";

type Margins = {
  unit: "fraction" | "px";
  top: number; bottom: number; left: number; right: number;
};

export function zoneRect(m: Margins, w: number, h: number): Rect {
  const f = m.unit === "fraction";
  return {
    x0: f ? m.left * w : m.left, y0: f ? m.top * h : m.top,
    x1: w - (f ? m.right * w : m.right),
    y1: h - (f ? m.bottom * h : m.bottom),
  };
}

/** The zone of a profile id on a picture w x h, or null when the
 * profile states none (then nothing is claimed about it). */
export function zoneFor(profileId: string, w: number, h: number):
Rect | null {
  const p = getProfile(profileId);
  if (!p) throw new Error(`no delivery profile named ${profileId}`);
  return p.safeZone ? zoneRect(p.safeZone, w, h) : null;
}

const EDGE = 0.5; // a box may overshoot by half a pixel of rounding

const outside = (b: Box, z: Rect): string[] => {
  const out: string[] = [];
  if (b.y < z.y0 - EDGE) out.push(`${Math.ceil(z.y0 - b.y)} px over the top`);
  if (b.x < z.x0 - EDGE) out.push(`${Math.ceil(z.x0 - b.x)} px over the left`);
  if (b.x + b.w > z.x1 + EDGE) {
    out.push(`${Math.ceil(b.x + b.w - z.x1)} px over the right`);
  }
  if (b.y + b.h > z.y1 + EDGE) {
    out.push(`${Math.ceil(b.y + b.h - z.y1)} px over the bottom`);
  }
  return out;
};

/** Each text and logo box that crosses the zone, with by how much. */
export function zoneFindings(els: Element[], z: Rect): Finding[] {
  const found: Finding[] = [];
  for (const e of els) {
    const o = outside(e.box, z);
    if (o.length) {
      found.push({ element: e.id, rule: "safe-zone",
        message: `${e.kind} "${e.id}" leaves the safe zone: `
          + o.join(", ") });
    }
  }
  return found;
}
