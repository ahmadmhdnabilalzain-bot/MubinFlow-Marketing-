// Click and move effects drawn as rings, ticks and light: the measured
// burst, the shockwave, the flashlight and the particle web.
import { dot, glow, line, tag } from "../draw";
import { clamp, damp, marketingRandom, num, rgba, TAU } from "../math";
import { COOL, ON_DARK, WARM } from "../colours";
import type { MarketingCursorDef } from "../types";

type Burst = { x: number; y: number; age: number };

export const CLICK_BURST: MarketingCursorDef = { id: "click-burst",
  name: "Click burst", kind: "trail", colours: WARM,
  about: "Every click fires a radial burst of measurement ticks in the "
    + "signal colour, with a thin range ring and the click coordinates.",
  extras: [
    { key: "ticks", label: "Ticks", min: 6, max: 48, step: 1, default: 24 },
    { key: "radius", label: "Radius", min: 30, max: 240, step: 5,
      default: 110 },
    { key: "life", label: "Life", min: 0.3, max: 2, step: 0.05,
      default: 0.9 }],
  switches: [{ key: "label", label: "Coordinates", default: true }],
  create: (m) => {
    const bursts: Burst[] = [];
    return {
      alive: () => bursts.length > 0,
      step(f) {
        for (const c of f.clicks) bursts.push({ x: c.x, y: c.y, age: 0 });
        for (const b of bursts) b.age += f.dt;
        while (bursts.length && bursts[0]!.age > num(m.s, "life"))
          bursts.shift();
      },
      draw(g) {
        const life = num(m.s, "life"), R = num(m.s, "radius");
        const n = num(m.s, "ticks");
        for (const b of bursts) {
          const u = b.age / life, e = 1 - (1 - u) ** 3, k = 1 - u;
          const c = String(m.s["colour1"]);
          for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU, long = i % 4 === 0;
            const r0 = R * e * 0.55, r1 = r0 + (long ? 22 : 11) * k;
            line(g, b.x + Math.cos(a) * r0, b.y + Math.sin(a) * r0,
              b.x + Math.cos(a) * r1, b.y + Math.sin(a) * r1,
              rgba(c, k), long ? 1.8 : 1);
          }
          g.strokeStyle = rgba(String(m.s["colour0"]), 0.5 * k);
          g.lineWidth = 1; g.beginPath();
          g.arc(b.x, b.y, R * e, 0, TAU); g.stroke();
          dot(g, b.x, b.y, 2.5, c);
          if (m.s["label"]) tag(g, `x ${Math.round(b.x)}  y ${Math.round(
            b.y)}`, b.x + 10, b.y + 10, `rgba(16,21,28,${0.85 * k})`,
          rgba(String(m.s["colour0"]), k));
        }
      },
    };
  } };

type Wave = { x: number; y: number; age: number; power: number };

export const SHOCKWAVE: MarketingCursorDef = { id: "shockwave",
  name: "Shockwave", kind: "trail", colours: COOL,
  about: "Clicks send rings of light across the page like a drop in "
    + "still water and moving leaves small ripples; waves overlap and "
    + "add up, and holding the press longer makes a bigger swell.",
  extras: [
    { key: "speed2", label: "Wave speed", min: 100, max: 800, step: 10,
      default: 360 },
    { key: "rings", label: "Rings", min: 1, max: 6, step: 1, default: 3 },
    { key: "life", label: "Life", min: 0.4, max: 3, step: 0.1,
      default: 1.4 }],
  switches: [{ key: "ripples", label: "Ripples on move", default: true }],
  create: (m) => {
    const waves: Wave[] = [];
    let lx = 0, ly = 0, run = 0, seen = false, wasDown = false;
    return {
      alive: () => waves.length > 0,
      step(f) {
        for (const c of f.clicks) waves.push({ x: c.x, y: c.y, age: 0,
          power: 0.55 });
        if (wasDown && !f.down) waves.push({ x: f.x, y: f.y, age: 0,
          power: clamp(0.7 + f.held * 0.8, 0.7, 2.2) });
        wasDown = f.down;
        if (f.inside && m.s["ripples"]) {
          if (seen) run += Math.hypot(f.x - lx, f.y - ly);
          if (run > 48) { run = 0; waves.push({ x: f.x, y: f.y, age: 0,
            power: 0.22 }); }
          lx = f.x; ly = f.y; seen = true;
        } else seen = false;
        for (const w of waves) w.age += f.dt;
        for (let i = waves.length - 1; i >= 0; i--)
          if (waves[i]!.age > num(m.s, "life")) waves.splice(i, 1);
      },
      draw(g) {
        const life = num(m.s, "life"), v = num(m.s, "speed2");
        const n = num(m.s, "rings");
        g.globalCompositeOperation = "lighter";
        const dpr = g.getTransform().a;
        for (const w of waves) {
          const k = 1 - w.age / life;
          for (let i = 0; i < n; i++) {
            const r = (w.age - i * 0.09) * v * Math.sqrt(w.power);
            if (r <= 2) continue;
            const c = i % 2 ? String(m.s["colour2"])
              : String(m.s["colour1"]);
            const e = k * w.power / (1 + i * 0.45), p = Math.min(1.7,
              w.power + 0.4);
            g.shadowColor = c; g.shadowBlur = 26 * dpr;
            g.strokeStyle = rgba(c, Math.min(1, 0.3 * e));
            g.lineWidth = (15 - i * 2) * p; g.beginPath();
            g.arc(w.x, w.y, r, 0, TAU); g.stroke();
            g.shadowBlur = 10 * dpr;
            g.strokeStyle = rgba(c, Math.min(1, 0.95 * e));
            g.lineWidth = (4.6 - i * 0.7) * p; g.beginPath();
            g.arc(w.x, w.y, r, 0, TAU); g.stroke();
            g.shadowBlur = 0;
            g.strokeStyle = rgba("#ffffff", 0.9 * e); g.lineWidth = 1.4;
            g.lineCap = "round";
            for (const a0 of [-1.25, 2.0]) {
              g.beginPath(); g.arc(w.x, w.y, r, a0, a0 + 0.55); g.stroke();
            }
          }
          glow(g, w.x, w.y, 40 * w.power * k, String(m.s["colour0"]),
            0.7 * k);
        }
        g.globalCompositeOperation = "source-over";
      },
    };
  } };

export const FLASHLIGHT: MarketingCursorDef = { id: "flashlight",
  name: "Flashlight", kind: "lens", colours: WARM,
  about: "Explore in the dark with a warm beam that follows your "
    + "pointer; the light falls off like a real lamp and fine dust "
    + "drifts through the beam when you move it.",
  extras: [
    { key: "radius", label: "Beam radius", min: 60, max: 400, step: 5,
      default: 170 },
    { key: "dark", label: "Darkness", min: 0.3, max: 0.98, step: 0.01,
      default: 0.9 },
    { key: "dust", label: "Dust", min: 0, max: 60, step: 1, default: 24 }],
  create: (m) => {
    const rand = marketingRandom(m.seed);
    let bx = -999, by = -999;
    const dust = Array.from({ length: 60 }, () => ({ a: rand() * TAU,
      r: rand(), s: 0.2 + rand(), p: rand() * TAU }));
    return {
      replaces: true,
      step(f) {
        if (bx === -999) { bx = f.x; by = f.y; }
        bx = damp(bx, f.x, 18, f.dt); by = damp(by, f.y, 18, f.dt);
      },
      draw(g, f) {
        if (!f.inside) return;
        const R = num(m.s, "radius") * num(m.s, "size");
        g.save(); g.globalCompositeOperation = "source-over";
        const layer = new Path2D(); layer.rect(0, 0, f.w, f.h);
        g.fillStyle = rgba("#0a0c12", num(m.s, "dark")); g.fill(layer);
        g.globalCompositeOperation = "destination-out";
        const k = g.createRadialGradient(bx, by, 0, bx, by, R);
        k.addColorStop(0, "rgba(0,0,0,1)"); k.addColorStop(0.35,
          "rgba(0,0,0,.72)"); k.addColorStop(0.7, "rgba(0,0,0,.2)");
        k.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = k; g.fillRect(0, 0, f.w, f.h);
        g.globalCompositeOperation = "lighter";
        glow(g, bx, by, R * 0.9, String(m.s["colour2"]), 0.16);
        glow(g, bx, by, R * 0.25, String(m.s["colour0"]), 0.18);
        const n = num(m.s, "dust"), live = clamp(f.speed / 500, 0.15, 1);
        for (let i = 0; i < n; i++) {
          const d = dust[i]!, a = d.a + f.t * 0.2 * d.s * live;
          const r = d.r * R * 0.85;
          dot(g, bx + Math.cos(a + d.p) * r, by + Math.sin(a * 1.3) * r,
            0.9 + d.s * 0.8, rgba("#fff3d6", 0.45 * (1 - d.r * 0.7)));
        }
        g.restore();
      },
    };
  } };

type Node = { x: number; y: number; vx: number; vy: number };

export const PARTICLE_WEB: MarketingCursorDef = { id: "particle-web",
  name: "Particle web", kind: "field", colours: ON_DARK,
  about: "A drifting constellation that connects, gathers or parts "
    + "around your pointer; click for a burst.",
  extras: [
    { key: "count", label: "Count", min: 20, max: 300, step: 1,
      default: 140 },
    { key: "mode", label: "Mode (0 connect, 1 gather, 2 part)", min: 0,
      max: 2, step: 1, default: 0 },
    { key: "radius", label: "Radius", min: 40, max: 400, step: 5,
      default: 180 },
    { key: "force", label: "Force", min: 0, max: 2, step: 0.05,
      default: 0.7 },
    { key: "link", label: "Link distance", min: 30, max: 220, step: 5,
      default: 100 },
    { key: "grain", label: "Particle size", min: 0.5, max: 5, step: 0.25,
      default: 1.5 }],
  create: (m) => {
    const rand = marketingRandom(m.seed);
    const ps: Node[] = Array.from({ length: num(m.s, "count") }, () => ({
      x: rand() * m.w, y: rand() * m.h, vx: (rand() - 0.5) * 24,
      vy: (rand() - 0.5) * 24 }));
    return {
      alive: () => true,
      step(f) {
        const R = num(m.s, "radius"), F = num(m.s, "force");
        const mode = Math.round(num(m.s, "mode"));
        for (const c of f.clicks) for (const p of ps) {
          const d = Math.hypot(p.x - c.x, p.y - c.y) || 1;
          if (d < R * 1.5) { p.vx += (p.x - c.x) / d * 260 * F;
            p.vy += (p.y - c.y) / d * 260 * F; }
        }
        for (const p of ps) {
          if (f.inside && mode > 0) {
            const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy);
            if (d < R && d > 1) {
              const s = (mode === 1 ? 1 : -1) * (1 - d / R) * F * 140;
              p.vx += dx / d * s * f.dt; p.vy += dy / d * s * f.dt;
            }
          }
          p.vx *= Math.pow(0.5, f.dt); p.vy *= Math.pow(0.5, f.dt);
          if (Math.hypot(p.vx, p.vy) < 10) { p.vx *= 1.01; p.vy *= 1.01; }
          p.x += p.vx * f.dt; p.y += p.vy * f.dt;
          if (p.x < 0 || p.x > f.w) { p.vx *= -1; p.x = clamp(p.x, 0, f.w); }
          if (p.y < 0 || p.y > f.h) { p.vy *= -1; p.y = clamp(p.y, 0, f.h); }
        }
      },
      draw(g, f) {
        const L = num(m.s, "link"), c0 = String(m.s["colour0"]);
        const c1 = String(m.s["colour1"]);
        g.lineWidth = 1;
        for (let i = 0; i < ps.length; i++) {
          const a = ps[i]!;
          for (let j = i + 1; j < ps.length; j++) {
            const b = ps[j]!, d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < L) line(g, a.x, a.y, b.x, b.y, rgba(c0,
              0.5 * (1 - d / L)), 1);
          }
          if (f.inside && Math.round(num(m.s, "mode")) === 0) {
            const d = Math.hypot(a.x - f.x, a.y - f.y);
            if (d < num(m.s, "radius")) line(g, a.x, a.y, f.x, f.y,
              rgba(c1, 0.6 * (1 - d / num(m.s, "radius"))), 1);
          }
        }
        for (const p of ps) dot(g, p.x, p.y, num(m.s, "grain"),
          rgba(c0, 0.9));
        if (f.inside) dot(g, f.x, f.y, 3, c1);
      },
    };
  } };
