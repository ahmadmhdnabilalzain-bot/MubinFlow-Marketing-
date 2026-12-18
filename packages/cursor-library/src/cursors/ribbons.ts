// Ribbon trails: the silky streak, the mercury swirl and the ghost arrow
// echoes. Each keeps a lag chain or a history of the pointer; when the
// pointer stops the tail folds back into it.
import { dot, glow, type G } from "../draw";
import { MarketingHistory, trailPush } from "../sim/history";
import { clamp, mix, num, rgba, TAU } from "../math";
import { COOL, WARM, ON_DARK } from "../colours";
import type { MarketingCursorDef, MarketingCursorMake,
  MarketingFrame } from "../types";
import { arrowPath } from "./shapes";

type P = { x: number; y: number };
const chain = (n: number): P[] => Array.from({ length: n },
  () => ({ x: -999, y: -999 }));

/** Draws a tapered ribbon along points: width w at the head to 0. */
function ribbon(g: G, p: P[], w: number, fill: (i: number) => string):
  void {
  for (let i = p.length - 1; i > 0; i--) {
    const k = 1 - i / p.length;
    g.strokeStyle = fill(i); g.lineWidth = Math.max(0.4, w * k * k);
    g.lineCap = "round"; g.beginPath();
    g.moveTo(p[i]!.x, p[i]!.y); g.lineTo(p[i - 1]!.x, p[i - 1]!.y);
    g.stroke();
  }
}

/** Moves the head toward the pointer and records it once per 1/60 s;
 * a stopped pointer fills the buffer with its own spot, which is what
 * folds the tail back into it. */
function advance(pts: P[], f: MarketingFrame, smoothing: number,
  clock: { acc: number; hx: number; hy: number }): void {
  if (pts[0]!.x === -999) {
    clock.hx = f.x; clock.hy = f.y;
    for (const q of pts) { q.x = f.x; q.y = f.y; }
  }
  const k = 1 - Math.pow(smoothing, f.dt * 60);
  if (f.inside) { clock.hx += (f.x - clock.hx) * k;
    clock.hy += (f.y - clock.hy) * k; }
  trailPush(pts, clock, f.dt);
}

export const SILKY: MarketingCursorDef = { id: "silky", name: "Silk ribbon",
  kind: "trail", colours: ON_DARK,
  about: "A streak of light that follows the pointer like a long "
    + "exposure of a moving lamp: white-hot core, soft glow, cooling to "
    + "amber along the tail; it folds back into the pointer when you stop.",
  extras: [
    { key: "samples", label: "Samples", min: 8, max: 120, step: 1,
      default: 56 },
    { key: "width", label: "Width", min: 2, max: 40, step: 1, default: 16 },
    { key: "smoothing", label: "Smoothing", min: 0.05, max: 0.9,
      step: 0.05, default: 0.3 },
    { key: "glow", label: "Glow", min: 0, max: 1, step: 0.05, default: 0.6 },
    { key: "intensity", label: "Intensity", min: 0.1, max: 1, step: 0.05,
      default: 0.9 }],
  create: (m: MarketingCursorMake) => {
    const pts = chain(num(m.s, "samples"));
    const [c0, c1] = [String(m.s["colour0"]), String(m.s["colour1"])];
    let live = false;
    const clock = { acc: 0, hx: 0, hy: 0 };
    return {
      alive: () => live,
      step(f) {
        advance(pts, f, num(m.s, "smoothing"), clock);
        live = pts.some((q) => Math.hypot(q.x - clock.hx,
          q.y - clock.hy) > 0.6);
      },
      draw(g, f) {
        if (!f.inside && !live) return;
        const w = num(m.s, "width") * num(m.s, "size");
        const a = num(m.s, "intensity"), gl = num(m.s, "glow");
        g.globalCompositeOperation = "lighter";
        const col = (i: number, alpha: number) =>
          rgba(mix(c0, c1, Math.min(1, (i / pts.length) * 1.4)),
            alpha * a * (1 - i / pts.length));
        ribbon(g, pts, w * 2.2, (i) => col(i, 0.1 * gl));
        ribbon(g, pts, w * 0.8, (i) => col(i, 0.55));
        ribbon(g, pts, w * 0.28, (i) => rgba("#ffffff", a * 0.9 *
          (1 - i / pts.length)));
        glow(g, pts[0]!.x, pts[0]!.y, w * 1.1, c0, 0.22 * gl * a);
        g.globalCompositeOperation = "source-over";
      },
    };
  } };

export const SWIRL: MarketingCursorDef = { id: "swirl", name: "Mercury swirl",
  kind: "trail", colours: COOL,
  about: "A ribbon of liquid mercury follows the pointer and tapers to a "
    + "fine tail; a glint runs down its length and it draws itself back "
    + "into the pointer when you stop.",
  extras: [
    { key: "samples", label: "Length", min: 12, max: 90, step: 1,
      default: 44 },
    { key: "width", label: "Width", min: 3, max: 30, step: 1, default: 13 },
    { key: "smoothing", label: "Smoothing", min: 0.05, max: 0.9,
      step: 0.05, default: 0.4 },
    { key: "glint", label: "Glint", min: 0, max: 1, step: 0.05,
      default: 0.8 }],
  create: (m) => {
    const pts = chain(num(m.s, "samples"));
    let live = false;
    const clock = { acc: 0, hx: 0, hy: 0 };
    const c = [String(m.s["colour0"]), String(m.s["colour1"]),
      String(m.s["colour2"])];
    return {
      alive: () => live,
      step(f) {
        advance(pts, f, num(m.s, "smoothing"), clock);
        live = pts.some((q) => Math.hypot(q.x - clock.hx,
          q.y - clock.hy) > 0.6);
      },
      draw(g, f) {
        if (!f.inside && !live) return;
        const w = num(m.s, "width") * num(m.s, "size");
        const n = pts.length, gl = num(m.s, "glint");
        const run = (f.t * 0.9) % 1.4;
        ribbon(g, pts, w, (i) => mix(c[1]!, "#6f7787", i / n));
        ribbon(g, pts, w * 0.55, (i) => mix(c[0]!, c[1]!, i / n));
        ribbon(g, pts, w * 0.22, (i) => {
          const d = Math.abs(i / n - run * 0.9);
          return rgba("#ffffff", gl * Math.max(0, 1 - d * 7));
        });
        dot(g, pts[0]!.x, pts[0]!.y, w * 0.5, c[0]!);
        dot(g, pts[0]!.x - w * 0.15, pts[0]!.y - w * 0.15, w * 0.16,
          rgba("#ffffff", 0.9 * gl));
      },
    };
  } };

export const GHOST: MarketingCursorDef = { id: "ghost", name: "Ghost arrows",
  kind: "trail", colours: WARM,
  about: "A crisp silver arrow leaves a multiple exposure of itself: "
    + "earlier frames trail behind it, softer, dimmer and warmer, joined "
    + "by a faint streak of light.",
  extras: [
    { key: "frames", label: "Echoes", min: 2, max: 16, step: 1, default: 8 },
    { key: "life", label: "Life", min: 0.1, max: 1.2, step: 0.05,
      default: 0.5 },
    { key: "streak", label: "Streak", min: 0, max: 1, step: 0.05,
      default: 0.5 }],
  create: (m) => {
    const h = new MarketingHistory(160);
    let live = false;
    return {
      replaces: true, alive: () => live,
      step(f) {
        const l = h.last;
        if (f.inside && (!l || f.t - l.t > 0.016)) h.push(f.x, f.y, f.t);
        h.prune(f.t, num(m.s, "life"));
        live = h.marks.length > 1;
      },
      draw(g, f) {
        const n = num(m.s, "frames"), life = num(m.s, "life");
        const s = num(m.s, "size"), a = num(m.s, "streak");
        const mk = h.marks;
        if (mk.length > 1) {
          g.lineCap = "round";
          for (let i = 1; i < mk.length; i++) {
            const k = 1 - (f.t - mk[i]!.t) / life;
            g.strokeStyle = rgba(String(m.s["colour1"]), 0.35 * a * k);
            g.lineWidth = 5 * k * s; g.beginPath();
            g.moveTo(mk[i - 1]!.x, mk[i - 1]!.y);
            g.lineTo(mk[i]!.x, mk[i]!.y); g.stroke();
          }
        }
        for (let e = n; e >= 1; e--) {
          const target = f.t - (e / n) * life;
          const q = mk.find((p) => p.t >= target);
          if (!q) continue;
          const k = 1 - e / (n + 1);
          g.save(); g.translate(q.x, q.y); g.scale(s, s);
          g.globalAlpha = 0.5 * k;
          g.fillStyle = mix(String(m.s["colour0"]),
            String(m.s["colour1"]), 1 - k);
          g.fill(arrowPath()); g.restore();
        }
        if (!f.inside) return;
        g.save(); g.translate(f.x, f.y); g.scale(s, s); g.globalAlpha = 1;
        g.lineWidth = 1.6; g.strokeStyle = "#10151c"; g.lineJoin = "round";
        g.stroke(arrowPath());
        g.fillStyle = String(m.s["colour0"]); g.fill(arrowPath());
        g.restore();
      },
    };
  } };
void clamp; void TAU;
