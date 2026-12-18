// Cursors with weight: the rope, the spring chain, the chrome drop and
// the cloth. The physics lives in ../sim and is tested without a
// browser.
import { dot, glow, line, smooth, type G } from "../draw";
import { marketingChain, marketingChainStep, type MarketingChain }
  from "../sim/chain";
import { clothRestore, marketingCloth, marketingClothStep, type
  MarketingCloth } from "../sim/cloth";
import { clamp, damp, mix, num, rgba, TAU } from "../math";
import { ON_DARK, ON_LIGHT, WARM } from "../colours";
import type { MarketingCursorDef } from "../types";

function curve(g: G, c: MarketingChain, w: number, stroke: string): void {
  g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = "round";
  g.lineJoin = "round"; g.beginPath();
  g.moveTo(c.x[0]!, c.y[0]!);
  for (let i = 1; i < c.x.length - 1; i++)
    g.quadraticCurveTo(c.x[i]!, c.y[i]!, (c.x[i]! + c.x[i + 1]!) / 2,
      (c.y[i]! + c.y[i + 1]!) / 2);
  g.lineTo(c.x[c.x.length - 1]!, c.y[c.y.length - 1]!); g.stroke();
}

export const ROPE: MarketingCursorDef = { id: "rope", name: "Rope",
  kind: "physics", colours: ON_DARK,
  about: "A soft cord with real weight. It swings from your pointer, "
    + "keeps its length and settles on the floor.",
  extras: [
    { key: "segments", label: "Segments", min: 6, max: 60, step: 1,
      default: 24 },
    { key: "length", label: "Length", min: 60, max: 600, step: 10,
      default: 240 },
    { key: "gravity", label: "Gravity", min: 100, max: 2400, step: 50,
      default: 1000 },
    { key: "damping", label: "Damping", min: 0.9, max: 1, step: 0.005,
      default: 0.98 },
    { key: "thick", label: "Thickness", min: 1, max: 10, step: 0.5,
      default: 3 }],
  switches: [{ key: "weight", label: "End weight", default: true }],
  create: (m) => {
    const n = num(m.s, "segments");
    const c = marketingChain(n, num(m.s, "length") / n, m.w / 2, 0);
    let live = false;
    return {
      alive: () => live,
      step(f) {
        marketingChainStep(c, f.inside ? f.x : c.x[0]!,
          f.inside ? f.y : c.y[0]!, { gravity: num(m.s, "gravity"),
            drag: num(m.s, "damping"), stiffness: 1, floor: f.h - 10 },
        f.dt);
        live = true;
      },
      draw(g) {
        const w = num(m.s, "thick") * num(m.s, "size");
        g.save(); g.shadowColor = rgba(String(m.s["colour1"]), 0.55);
        g.shadowBlur = 9 * g.getTransform().a;
        curve(g, c, w + 1.5, rgba("#10151c", 0.7));
        g.restore();
        curve(g, c, w, String(m.s["colour0"]));
        curve(g, c, Math.max(1, w * 0.35), String(m.s["colour1"]));
        if (m.s["weight"]) { const i = n - 1, r = w * 2.4;
          const k = g.createRadialGradient(c.x[i]! - r * 0.35,
            c.y[i]! - r * 0.35, r * 0.1, c.x[i]!, c.y[i]!, r);
          k.addColorStop(0, "#ffffff");
          k.addColorStop(0.5, String(m.s["colour1"]));
          k.addColorStop(1, "#3a2f6b");
          g.fillStyle = k; g.beginPath(); g.arc(c.x[i]!, c.y[i]!, r, 0,
            TAU); g.fill(); }
      },
    };
  } };

export const SPRING_CHAIN: MarketingCursorDef = { id: "spring-chain",
  name: "Spring chain", kind: "physics", colours: ON_DARK,
  about: "A chain of brushed steel beads hangs from your pointer. It "
    + "has weight: it swings when you move, stretches on a fling and "
    + "settles under gravity.",
  extras: [
    { key: "beads", label: "Beads", min: 4, max: 30, step: 1, default: 12 },
    { key: "gap", label: "Spacing", min: 8, max: 40, step: 1, default: 18 },
    { key: "gravity", label: "Gravity", min: 100, max: 2400, step: 50,
      default: 900 },
    { key: "stiff", label: "Stiffness", min: 0.1, max: 1, step: 0.05,
      default: 0.35 },
    { key: "bead", label: "Bead size", min: 2, max: 12, step: 0.5,
      default: 6 }],
  create: (m) => {
    const c = marketingChain(num(m.s, "beads"), num(m.s, "gap"), m.w / 2, 0);
    return {
      alive: () => true,
      step(f) {
        marketingChainStep(c, f.inside ? f.x : c.x[0]!,
          f.inside ? f.y : c.y[0]!, { gravity: num(m.s, "gravity"),
            drag: 0.985, stiffness: num(m.s, "stiff"), iterations: 3,
            floor: f.h - 8 }, f.dt);
      },
      draw(g) {
        const r0 = num(m.s, "bead") * num(m.s, "size");
        line(g, c.x[0]!, c.y[0]!, c.x[c.x.length - 1]!,
          c.y[c.y.length - 1]!, rgba(String(m.s["colour0"]), 0.0), 1);
        for (let i = 1; i < c.x.length; i++) line(g, c.x[i - 1]!,
          c.y[i - 1]!, c.x[i]!, c.y[i]!, rgba(String(m.s["colour2"]),
            0.7), 1.4);
        for (let i = 0; i < c.x.length; i++) {
          const r = r0 * (1 - (i / c.x.length) * 0.35);
          const k = g.createRadialGradient(c.x[i]! - r * 0.4,
            c.y[i]! - r * 0.4, r * 0.1, c.x[i]!, c.y[i]!, r);
          k.addColorStop(0, "#ffffff");
          k.addColorStop(0.45, String(m.s["colour0"]));
          k.addColorStop(1, String(m.s["colour2"]));
          g.fillStyle = k; g.beginPath(); g.arc(c.x[i]!, c.y[i]!, r, 0,
            TAU); g.fill();
        }
      },
    };
  } };

export const SQUISH: MarketingCursorDef = { id: "squish",
  name: "Velocity squish", kind: "physics", colours: ON_LIGHT,
  about: "A drop of liquid chrome rides on the pointer. Move fast and "
    + "it pulls into a teardrop along its path with the room reflected "
    + "in its skin; stop and it rounds back into a bead.",
  extras: [
    { key: "radius", label: "Drop size", min: 6, max: 40, step: 1,
      default: 18 },
    { key: "stretch", label: "Stretch", min: 0, max: 2, step: 0.05,
      default: 1 },
    { key: "wobble", label: "Wobble", min: 0, max: 1, step: 0.05,
      default: 0.5 }],
  create: (m) => {
    let x = -99, y = -99, vx = 0, vy = 0, st = 0, ang = 0, wob = 0;
    return {
      replaces: true,
      step(f) {
        if (x === -99) { x = f.x; y = f.y; }
        const k = 120, c = 16 - num(m.s, "wobble") * 8;
        vx += ((f.x - x) * k - vx * c) * f.dt;
        vy += ((f.y - y) * k - vy * c) * f.dt;
        x += vx * f.dt; y += vy * f.dt;
        const sp = Math.hypot(vx, vy);
        st = damp(st, clamp(sp / 900, 0, 1) * num(m.s, "stretch"), 14, f.dt);
        if (sp > 30) ang = Math.atan2(vy, vx);
        wob = damp(wob, 0, 8, f.dt);
      },
      draw(g, f) {
        if (!f.inside) return;
        const r = num(m.s, "radius") * num(m.s, "size");
        const T = r * st * 3.4, d = r + T, al = Math.acos(r / d);
        g.save(); g.translate(x, y); g.rotate(ang);
        g.beginPath(); g.moveTo(-d, 0);
        g.lineTo(Math.cos(Math.PI - al) * r, Math.sin(Math.PI - al) * r);
        g.arc(0, 0, r, Math.PI - al, -(Math.PI - al), true);
        g.closePath(); g.save(); g.clip();
        g.rotate(-ang);
        const k = g.createLinearGradient(0, -r, 0, r);
        k.addColorStop(0, "#d6e0ff"); k.addColorStop(0.44, "#6f80c8");
        k.addColorStop(0.5, "#10162a"); k.addColorStop(0.56, "#e2d3ac");
        k.addColorStop(1, "#7a6841");
        g.fillStyle = k; g.fillRect(-d * 2, -r * 2, d * 4, r * 4);
        g.restore();
        g.strokeStyle = rgba("#ffffff", 0.35); g.lineWidth = 1; g.stroke();
        g.fillStyle = rgba("#ffffff", 0.9); g.beginPath();
        g.ellipse(r * 0.2, -r * 0.5, r * 0.32, r * 0.13, 0, 0, TAU);
        g.fill(); g.restore();
      },
    };
  } };

/** One row or column as a smooth curve, split where a link is torn;
 * each short stretch takes the strain of the link under it. */
function sheet(g: G, c: MarketingCloth, idx: number[], next: number,
  rest: number, calm: string, hot: string): void {
  let run: number[] = [];
  const flush = () => {
    if (run.length > 1) {
      const pts = smooth(run.map((q) => ({ x: c.x[q]!, y: c.y[q]! })), 4);
      for (let k = 1; k < pts.length; k++) {
        const q = run[Math.min(run.length - 2, Math.floor((k - 1) / 4))]!;
        const q2 = run[Math.min(run.length - 1, Math.floor((k - 1) / 4)
          + 1)]!;
        const d = Math.hypot(c.x[q]! - c.x[q2]!, c.y[q]! - c.y[q2]!) / rest;
        const s = clamp((d - 1) * 2.2, 0, 1);
        g.strokeStyle = mix(calm, hot, s);
        g.globalAlpha = 0.45 + s * 0.5;
        g.beginPath(); g.moveTo(pts[k - 1]!.x, pts[k - 1]!.y);
        g.lineTo(pts[k]!.x, pts[k]!.y); g.stroke();
      }
    }
    run = [];
  };
  for (let n = 0; n < idx.length; n++) {
    const q = idx[n]!;
    if (!run.length) run.push(q);
    if (n === idx.length - 1) { flush(); break; }
    if (c.link[q * 2 + next]) run.push(idx[n + 1]!); else flush();
  }
}

function drawCloth(g: G, c: MarketingCloth, calm: string, hot: string,
  dots: boolean): void {
  g.lineWidth = 1.2; g.lineCap = "round";
  const rowGap = c.hy[c.cols]! - c.hy[0]!, rows = c.x.length / c.cols;
  for (let j = 0; j < rows; j++)
    sheet(g, c, Array.from({ length: c.cols }, (_, i) => j * c.cols + i), 0,
      c.gap, calm, hot);
  for (let i = 0; i < c.cols; i++)
    sheet(g, c, Array.from({ length: rows }, (_, j) => j * c.cols + i), 1,
      rowGap, calm, hot);
  g.globalAlpha = 1;
  if (dots) for (let q = c.cols; q < c.x.length; q += 1)
    dot(g, c.x[q]!, c.y[q]!, 1.2, rgba(hot, 0.5));
}

export const CLOTH: MarketingCursorDef = { id: "cloth", name: "Cloth",
  kind: "physics", colours: WARM,
  about: "Push through a fine curtain, or press to grab a fold. Switch "
    + "Tear on to pull it apart; double click to restore it.",
  extras: [
    { key: "density", label: "Density", min: 10, max: 40, step: 1,
      default: 24 },
    { key: "radius", label: "Push radius", min: 20, max: 160, step: 5,
      default: 70 },
    { key: "push", label: "Push", min: 0.2, max: 3, step: 0.1,
      default: 0.7 }],
  switches: [{ key: "tear", label: "Tear", default: false }],
  create: (m) => {
    const cols = Math.round(num(m.s, "density"));
    const rows = Math.max(6, Math.round(cols * m.h / Math.max(1, m.w)));
    const c = marketingCloth(cols, rows, m.w, 0, m.h);
    let lastClick = -9;
    return {
      alive: () => true,
      step(f) {
        for (const k of f.clicks) {
          if (f.t - lastClick < 0.35) clothRestore(c);
          lastClick = f.t; void k;
        }
        marketingClothStep(c, { x: f.x, y: f.y, vx: f.vx, vy: f.vy,
          down: f.down, inside: f.inside, radius: num(m.s, "radius"),
          push: num(m.s, "push"), tear: m.s["tear"] === true, dt: f.dt });
      },
      draw(g) {
        drawCloth(g, c, String(m.s["colour0"]), String(m.s["colour1"]),
          true);
      },
    };
  } };
void glow; void mix;
