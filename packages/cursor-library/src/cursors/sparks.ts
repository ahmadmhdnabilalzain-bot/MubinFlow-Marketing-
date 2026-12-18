// Particle trails: stardust, the pixel trail and the dotted measure.
import { dot, glow, line, star4, tag } from "../draw";
import { marketingRandom, num, rgba, mix, TAU } from "../math";
import { CORAL, GREEN, LILAC, ON_DARK, PAPER } from "../colours";
import type { MarketingCursorDef } from "../types";

type Spark = { x: number; y: number; vx: number; vy: number; age: number;
  life: number; rot: number; r: number; star: boolean; hue: number };

export const STARDUST: MarketingCursorDef = { id: "stardust",
  name: "Stardust", kind: "trail", colours: [PAPER, CORAL, LILAC],
  about: "Four-point sparkles scattered behind every movement in two "
    + "colours with cream dust; press to make a burst.",
  extras: [
    { key: "amount", label: "Amount", min: 1, max: 8, step: 1, default: 4 },
    { key: "grain", label: "Size", min: 3, max: 24, step: 1, default: 11 },
    { key: "gravity", label: "Gravity", min: -0.2, max: 0.4, step: 0.01,
      default: 0.06 },
    { key: "life", label: "Life", min: 0.3, max: 2.5, step: 0.1,
      default: 1.1 }],
  switches: [{ key: "burst", label: "Burst on press", default: true }],
  create: (m) => {
    const rand = marketingRandom(m.seed);
    const parts: Spark[] = [];
    let lx = 0, ly = 0, started = false, owed = 0;
    const emit = (x: number, y: number, vx: number, vy: number,
      star: boolean) => parts.push({ x, y, vx, vy, age: 0, star,
      life: num(m.s, "life") * (0.6 + rand() * 0.7), rot: rand() * TAU,
      r: num(m.s, "grain") * (0.5 + rand() * 0.8) * num(m.s, "size"),
      hue: rand() });
    return {
      alive: () => parts.length > 0,
      step(f) {
        if (f.inside) {
          if (started) owed += Math.hypot(f.x - lx, f.y - ly)
            * num(m.s, "amount") / 14;
          lx = f.x; ly = f.y; started = true;
          for (; owed >= 1; owed -= 1)
            emit(f.x + (rand() - 0.5) * 8, f.y + (rand() - 0.5) * 8,
              (rand() - 0.5) * 30, (rand() - 0.5) * 30, rand() < 0.55);
        }
        if (m.s["burst"]) for (const c of f.clicks)
          for (let i = 0; i < 18; i++) {
            const a = rand() * TAU, v = 60 + rand() * 180;
            emit(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, rand() < 0.6);
          }
        for (const p of parts) {
          p.age += f.dt; p.x += p.vx * f.dt; p.y += p.vy * f.dt;
          p.vy += num(m.s, "gravity") * 600 * f.dt;
          p.vx *= 0.985; p.rot += f.dt * 1.5;
        }
        for (let i = parts.length - 1; i >= 0; i--)
          if (parts[i]!.age > parts[i]!.life) parts.splice(i, 1);
      },
      draw(g) {
        for (const p of parts) {
          const k = 1 - p.age / p.life;
          if (!p.star) { dot(g, p.x, p.y, p.r * 0.18 * k + 0.5,
            rgba("#fff3d6", 0.8 * k)); continue; }
          const c = p.hue < 0.5 ? String(m.s["colour1"])
            : String(m.s["colour2"]);
          star4(g, p.x, p.y, p.r * (0.5 + 0.7 * k), p.rot, 0.3);
          g.fillStyle = rgba(c, Math.min(1, 1.3 * k)); g.fill();
          g.lineWidth = 0.8; g.strokeStyle = rgba("#ffffff", 0.5 * k);
          g.stroke();
        }
      },
    };
  } };

export const PIXEL_TRAIL: MarketingCursorDef = { id: "pixel-trail",
  name: "Pixel trail", kind: "trail", colours: GREEN,
  about: "Every cell of a small grid the pointer crosses lights up, "
    + "then cools down through the signal colour and goes out; a faint "
    + "patch of the grid and the active cell show where you are.",
  extras: [
    { key: "cell", label: "Cell", min: 4, max: 32, step: 1, default: 8 },
    { key: "cool", label: "Cool down", min: 0.2, max: 3, step: 0.1,
      default: 1.2 },
    { key: "patch", label: "Grid patch", min: 0, max: 8, step: 1,
      default: 3 }],
  create: (m) => {
    const heat = new Map<string, { i: number; j: number; h: number }>();
    let ci = -1, cj = -1;
    return {
      alive: () => heat.size > 0,
      step(f) {
        const c = num(m.s, "cell");
        if (f.inside) {
          ci = Math.floor(f.x / c); cj = Math.floor(f.y / c);
          heat.set(`${ci},${cj}`, { i: ci, j: cj, h: 1 });
        }
        for (const [k, v] of heat) {
          v.h -= f.dt / num(m.s, "cool");
          if (v.h <= 0) heat.delete(k);
        }
      },
      draw(g, f) {
        const c = num(m.s, "cell"), r = num(m.s, "patch");
        const [c0, c1, c2] = [String(m.s["colour0"]),
          String(m.s["colour1"]), String(m.s["colour2"])];
        if (f.inside && r > 0) {
          g.strokeStyle = rgba(c0, 0.1); g.lineWidth = 1; g.beginPath();
          for (let d = -r; d <= r + 1; d++) {
            g.moveTo((ci + d) * c, (cj - r) * c);
            g.lineTo((ci + d) * c, (cj + r + 1) * c);
            g.moveTo((ci - r) * c, (cj + d) * c);
            g.lineTo((ci + r + 1) * c, (cj + d) * c);
          }
          g.stroke();
        }
        for (const v of heat.values()) {
          g.fillStyle = v.h > 0.55 ? rgba(mix(c1, c0, (v.h - 0.55) * 2),
            0.95) : rgba(mix(c2, c1, v.h / 0.55), v.h * 1.6);
          g.fillRect(v.i * c, v.j * c, c - 1, c - 1);
        }
        if (f.inside) { g.strokeStyle = c0; g.lineWidth = 1.4;
          g.strokeRect(ci * c + 0.5, cj * c + 0.5, c - 1, c - 1); }
      },
    };
  } };

export const DOT_TRAIL: MarketingCursorDef = { id: "dot-trail",
  name: "Dot trail", kind: "trail", colours: ON_DARK,
  about: "A signal dot replaces the arrow and leaves a dotted path "
    + "behind it, measured as you go: ticks mark every 100 px and the "
    + "tip reads the distance travelled.",
  extras: [
    { key: "gap", label: "Dot gap", min: 4, max: 30, step: 1, default: 10 },
    { key: "life", label: "Life", min: 0.5, max: 6, step: 0.1,
      default: 2.4 },
    { key: "dotSize", label: "Dot size", min: 1, max: 6, step: 0.25,
      default: 2.5 }],
  switches: [{ key: "readout", label: "Distance readout", default: true }],
  create: (m) => {
    type D = { x: number; y: number; t: number; tick: boolean };
    const dots: D[] = [];
    let lx = 0, ly = 0, run = 0, total = 0, on = false;
    return {
      replaces: true, alive: () => dots.length > 0,
      step(f) {
        if (f.inside) {
          if (!on) { lx = f.x; ly = f.y; on = true; run = 0; }
          else {
            const gap = num(m.s, "gap");
            let d = Math.hypot(f.x - lx, f.y - ly);
            while (d > 0 && run + d >= gap) {
              const u = (gap - run) / d;
              lx += (f.x - lx) * u; ly += (f.y - ly) * u;
              d = Math.hypot(f.x - lx, f.y - ly); run = 0; total += gap;
              dots.push({ x: lx, y: ly, t: f.t, tick:
                Math.floor(total / 100) !== Math.floor((total - gap) / 100) });
            }
            run += d; lx = f.x; ly = f.y;
          }
        } else on = false;
        while (dots.length && f.t - dots[0]!.t > num(m.s, "life"))
          dots.shift();
        if (!dots.length && !f.inside) total = 0;
      },
      draw(g, f) {
        const life = num(m.s, "life"), r = num(m.s, "dotSize");
        for (const d of dots) {
          const k = 1 - (f.t - d.t) / life;
          dot(g, d.x, d.y, r * (0.4 + 0.6 * k), rgba(
            String(m.s["colour0"]), 0.85 * k));
          if (d.tick) line(g, d.x - 6, d.y - 6, d.x + 6, d.y + 6,
            rgba(String(m.s["colour1"]), k), 1.4);
        }
        if (!f.inside) return;
        glow(g, f.x, f.y, 14, String(m.s["colour1"]), 0.5);
        dot(g, f.x, f.y, 4 * num(m.s, "size"), String(m.s["colour1"]));
        if (m.s["readout"] && total > 0) tag(g, `${Math.round(total)} px`,
          f.x + 12, f.y + 10, "rgba(16,21,28,.85)",
          String(m.s["colour0"]));
      },
    };
  } };
