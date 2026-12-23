// A path, fitted whole into a box, as particle home positions.
import { boundsOf, flattenPath } from "./path";
import { samplePoints, type SampleOptions } from "./fill";
import type { Box, Contour } from "./types";

export interface FormOptions {
  width: number;               // box the shape is fitted into, in px
  height: number;
  count?: number;              // particles; default 3000
  edgeShare?: number;          // default 0.3
  pad?: number;                // room kept round the shape; default 6 %
  seed?: number;
  mode?: SampleOptions["mode"];
  tol?: number;                // flatness of curves, in path units
}

export interface Gap { left: number; right: number; top: number;
  bottom: number }

export interface FormShape {
  /** x0, y0, x1, y1, ... in px inside width by height, y down. */
  home: Float32Array;
  width: number; height: number; count: number;
  box: Box;                    // where the whole outline sits
  gap: Gap;                    // how far the points stop short of it
  shaped?: { script: "arabic" | "latin"; glyphs: number;
    contextual: number; fontId: string };
}

export function formFromContours(cs: Contour[], o: FormOptions): FormShape {
  const b = boundsOf(cs);
  const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
  if (!(bw > 0 || bh > 0)) throw new Error("path has no size to fit");
  const pad = o.pad ?? Math.min(o.width, o.height) * 0.06;
  const k = Math.min((o.width - 2 * pad) / (bw || Infinity),
    (o.height - 2 * pad) / (bh || Infinity));
  const ox = (o.width - bw * k) / 2 - b.x0 * k;
  const oy = (o.height - bh * k) / 2 - b.y0 * k;
  const pts = samplePoints(cs, { count: o.count ?? 3000, seed: o.seed,
    edgeShare: o.edgeShare, mode: o.mode });
  const home = new Float32Array(pts.length * 2);
  pts.forEach((p, i) => {
    home[2 * i] = p.x * k + ox; home[2 * i + 1] = p.y * k + oy;
  });
  const box = { x0: b.x0 * k + ox, y0: b.y0 * k + oy,
    x1: b.x1 * k + ox, y1: b.y1 * k + oy };
  return { home, width: o.width, height: o.height, count: pts.length,
    box, gap: gapOf(home, box) };
}

function gapOf(home: Float32Array, b: Box): Gap {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < home.length; i += 2) {
    x0 = Math.min(x0, home[i]!); x1 = Math.max(x1, home[i]!);
    y0 = Math.min(y0, home[i + 1]!); y1 = Math.max(y1, home[i + 1]!);
  }
  return { left: x0 - b.x0, right: b.x1 - x1, top: y0 - b.y0,
    bottom: b.y1 - y1 };
}

export function formFromPath(d: string, o: FormOptions): FormShape {
  return formFromContours(flattenPath(d, o.tol ?? 0.1), o);
}
