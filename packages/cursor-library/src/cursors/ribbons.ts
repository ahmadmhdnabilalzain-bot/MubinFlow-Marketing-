// Ribbon trails: the silky streak, the mercury swirl and the ghost arrow
// echoes. Each keeps a lag chain or a history of the pointer; when the
// pointer stops the tail folds back into it.
import { dot, glow, ribbonFill, smooth } from "../draw";
import { MarketingHistory, trailPush } from "../sim/history";
import { clamp, mix, num, rgba, TAU } from "../math";
import { COOL, GHOSTLY, SILK } from "../colours";
import type { MarketingCursorDef, MarketingCursorMake,
  MarketingFrame } from "../types";
import { arrowPath } from "./shapes";

type P = { x: number; y: number };
const chain = (n: number): P[] => Array.from({ length: n },
  () => ({ x: -999, y: -999 }));

/** Moves the head toward the pointer in two eased steps (round
 * corners, even when the mouse reports sparsely) and records it once
 * per 1/60 s; a stopped pointer fills the buffer with its own spot,
 * which is what folds the tail back into it. */
type Clock = { acc: number; hx: number; hy: number; ax: number;
  ay: number };
function advance(pts: P[], f: MarketingFrame, smoothing: number,
  clock: Clock): void {
  if (pts[0]!.x === -999) {
    clock.hx = clock.ax = f.x; clock.hy = clock.ay = f.y;
    for (const q of pts) { q.x = f.x; q.y = f.y; }
  }
  const rate = 2.4 + 28 * (1 - smoothing);
  const k = 1 - Math.exp(-rate * f.dt), k2 = 1 - Math.exp(-rate * 1.6
    * f.dt);
  if (f.inside) { clock.ax += (f.x - clock.ax) * k;
    clock.ay += (f.y - clock.ay) * k; }
  const ox = clock.hx, oy = clock.hy;
  clock.hx += (clock.ax - clock.hx) * k2;
  clock.hy += (clock.ay - clock.hy) * k2;
  const still = Math.hypot(clock.hx - ox, clock.hy - oy) / f.dt < 40;
  trailPush(pts, clock, f.dt, still ? 1 / 22 : 1 / 60);
}

export const SILKY: MarketingCursorDef = { id: "silky", name: "Silk ribbon",
  kind: "trail", colours: SILK,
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
    const clock: Clock = { acc: 0, hx: 0, hy: 0, ax: 0, ay: 0 };
    return {
      alive: () => live,
      step(f) {
        advance(pts, f, num(m.s, "smoothing"), clock);
        live = pts.some((q) => Math.hypot(q.x - clock.hx,
          q.y - clock.hy) > 0.6);
      },
      draw(g, f) {
        if (!f.inside && !live) return;
        const w = num(m.s, "width") * num(m.s, "size") / 2;
        const a = num(m.s, "intensity"), gl = num(m.s, "glow");
        const s = smooth(pts, 3);
        const warm = mix(c0, c1, 0.55), tail = rgba(c1, 0);
        g.globalCompositeOperation = "lighter";
        ribbonFill(g, s, (u) => w * 1.9 * (1 - u) ** 1.4 + 1,
          [[0, rgba(c1, 0.16 * gl * a)], [1, rgba(c1, 0)]], w * 2.4 * gl);
        ribbonFill(g, s, (u) => w * 0.5 * (1 - u) ** 1.1 + 0.4,
          [[0, rgba(warm, 0.95 * a)], [0.4, rgba(c1, 0.9 * a)],
            [1, tail]], w * 0.9 * gl);
        ribbonFill(g, s, (u) => w * 0.11 * (1 - u) ** 1.3 + 0.2,
          [[0, rgba("#ffffff", 0.95 * a)], [0.3, rgba("#ffffff", 0.3 * a)],
            [0.6, "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0)"]]);
        dot(g, s[0]!.x, s[0]!.y, w * 0.34 + 0.8, rgba("#ffffff", a));
        glow(g, s[0]!.x, s[0]!.y, w * 1.5, c1, 0.4 * gl * a);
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
    const clock: Clock = { acc: 0, hx: 0, hy: 0, ax: 0, ay: 0 };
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
        const w = num(m.s, "width") * num(m.s, "size") / 2;
        const gl = num(m.s, "glint"), s = smooth(pts, 3);
        const run = (f.t * 0.9) % 1.4, cut = mix(c[1]!, "#59627a", 0.6);
        ribbonFill(g, s, (u) => w * (1 - u) ** 0.9 + 0.3,
          [[0, c[1]!], [1, cut]], w * 0.7);
        ribbonFill(g, s, (u) => w * 0.62 * (1 - u) ** 0.9,
          [[0, c[0]!], [1, c[1]!]]);
        const at = Math.min(0.98, run * 0.9), hi = rgba("#ffffff", gl);
        ribbonFill(g, s, (u) => w * 0.22 * (1 - u) ** 0.9,
          [[0, "rgba(255,255,255,0)"], [Math.max(0, at - 0.12),
            "rgba(255,255,255,0)"], [at, hi], [Math.min(1, at + 0.12),
            "rgba(255,255,255,0)"], [1, "rgba(255,255,255,0)"]]);
        dot(g, s[0]!.x, s[0]!.y, w * 0.95, c[0]!);
        dot(g, s[0]!.x - w * 0.3, s[0]!.y - w * 0.3, w * 0.3,
          rgba("#ffffff", 0.9 * gl));
      },
    };
  } };

export const GHOST: MarketingCursorDef = { id: "ghost", name: "Ghost arrows",
  kind: "trail", colours: GHOSTLY,
  about: "A crisp silver arrow leaves a multiple exposure of itself: "
    + "earlier frames trail behind it, softer, dimmer and warmer, joined "
    + "by a faint streak of light.",
  extras: [
    { key: "frames", label: "Echoes", min: 2, max: 24, step: 1,
      default: 16 },
    { key: "life", label: "Life", min: 0.1, max: 1.2, step: 0.05,
      default: 0.6 },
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
            g.strokeStyle = rgba(String(m.s["colour2"]), 0.5 * a * k);
            g.lineWidth = 4 * k * s; g.beginPath();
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
          g.globalAlpha = 0.6 * k; g.shadowColor = String(m.s["colour2"]);
          g.shadowBlur = 10 * k * g.getTransform().a;
          g.fillStyle = mix(String(m.s["colour0"]),
            String(m.s["colour2"]), 1 - k);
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
