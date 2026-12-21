// One frame of the globe on a 2D canvas: the sphere's edge, the dot
// layers, the arcs drawn by length, the pins and their names.
import { arcFacesViewer, arcLine, arcProgress, drawnPart, parseArcs,
  type Timing } from "./arcs";
import { layerShows, projectDots, SPACING, type Layer } from "./dots";
import { cityOf, ortho, type View } from "./geo";
import { placeLabels, type LabelIn } from "./labels";
import type { Lang } from "./uae-map";

export interface PaintOptions {
  lang: Lang; pins: readonly string[]; arcs: readonly string[];
  labels: boolean; lift: number; timing: Timing;
  ink: string; accent: string; pin: string;
}

function dots(g: CanvasRenderingContext2D, layer: Layer, v: View,
  box: { w: number; h: number }, ink: string): void {
  if (!layerShows(layer, v)) return;
  const gap = (v.k * SPACING[layer] * Math.PI) / 180;
  const r = Math.max(0.8, Math.min(3, gap * 0.22));
  g.fillStyle = ink;
  const pts = projectDots(layer, v, box);
  for (let i = 0; i < pts.length; i += 2) {
    g.beginPath();
    g.arc(pts[i] as number, pts[i + 1] as number, r, 0, Math.PI * 2);
    g.fill();
  }
}

function arcs(g: CanvasRenderingContext2D, v: View, o: PaintOptions,
  ms: number): void {
  g.strokeStyle = o.accent;
  g.lineWidth = 2.5;
  g.lineCap = "round";
  parseArcs(o.arcs).forEach((pair, i) => {
    if (!arcFacesViewer(pair, v)) return;
    const part = drawnPart(arcLine(pair, v, o.lift),
      arcProgress(i, ms, o.timing));
    if (part.length < 2) return;
    g.beginPath();
    part.forEach((q, j) => (j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    g.stroke();
  });
}

function pins(g: CanvasRenderingContext2D, v: View, o: PaintOptions,
  box: { w: number; h: number }): void {
  const seen: LabelIn[] = [];
  for (const id of o.pins) {
    const c = cityOf(id);
    const { p, z } = ortho(v, c.lat, c.lon);
    if (z > 0) seen.push({ id, x: p[0], y: p[1], text: c[o.lang] });
  }
  g.font = "600 14px system-ui, sans-serif";
  g.direction = o.lang === "ar" ? "rtl" : "ltr";
  const names = o.labels ? placeLabels(seen, { size: 14, w: box.w,
    h: box.h, pinRadius: 5.5 }) : [];
  for (const q of seen) {
    g.fillStyle = o.pin;
    g.beginPath();
    g.arc(q.x, q.y, 5.5, 0, Math.PI * 2);
    g.fill();
  }
  for (const n of names) {
    if (n.leader) leader(g, n, o);
    g.textAlign = n.anchor === "middle" ? "center" : n.anchor === "start"
      ? "left" : "right";
    g.fillStyle = o.pin;
    g.fillText(n.text, n.x, n.y);
  }
}

function leader(g: CanvasRenderingContext2D, n: { px: number; py: number;
  x: number; y: number }, o: PaintOptions): void {
  g.strokeStyle = o.ink;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(n.px, n.py);
  g.lineTo(n.x, n.y - 4);
  g.stroke();
}

/** Draws one frame; `ms` is the time since the globe started. */
export function paint(g: CanvasRenderingContext2D, box: { w: number;
  h: number }, v: View, o: PaintOptions, ms: number): void {
  g.clearRect(0, 0, box.w, box.h);
  if (v.k < Math.max(box.w, box.h)) {
    g.strokeStyle = o.ink;
    g.globalAlpha = 0.35;
    g.beginPath();
    g.arc(v.cx, v.cy, v.k, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  }
  // Where the fine layer is drawn the coarse one steps back.
  g.globalAlpha = layerShows("uae", v) ? 0.3 : 1;
  dots(g, "world", v, box, o.ink);
  g.globalAlpha = 1;
  dots(g, "uae", v, box, o.ink);
  arcs(g, v, o, ms);
  pins(g, v, o, box);
}
