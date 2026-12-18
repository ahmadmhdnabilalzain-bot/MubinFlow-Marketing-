// Field cursors: smoke and ink on a fluid grid, a character grid that
// holds heat, compass needles and a warped dot grid.
import { MarketingFluid } from "../sim/fluid";
import { dot, line, tag } from "../draw";
import { clamp, damp, mix, num, rgb, rgba, TAU } from "../math";
import { ASCII, COOL, ON_DARK, SMOKE, WARM } from "../colours";
import type { MarketingCursorDef, MarketingCursorMake,
  MarketingFrame } from "../types";

const N = 80;

/** Pushes the pointer's motion into the fluid as force and dye. */
function stir(fl: MarketingFluid, f: MarketingFrame, px: { x: number;
  y: number }, r: number, dye: number, hue: number, gain: number): void {
  if (!f.inside) { px.x = -1; return; }
  if (px.x >= 0) {
    const dx = (f.x - px.x) / f.w, dy = (f.y - px.y) / f.h;
    const mv = Math.hypot(dx, dy);
    if (mv > 0) fl.splat(f.x / f.w, f.y / f.h, dx * gain * N, dy * gain * N,
      r, dye * Math.min(1, mv * 14), hue);
  }
  px.x = f.x; px.y = f.y;
}

/** Paints the dye grid scaled up onto the stage. */
function paint(g: CanvasRenderingContext2D, fl: MarketingFluid,
  img: ImageData, cv: HTMLCanvasElement, w: number, h: number,
  colour: (d: number, hue: number) => [number, number, number, number]):
  void {
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const q = fl.at(i + 1, j + 1), o = (j * N + i) * 4;
      const c = colour(fl.d[q]!, fl.h[q]!);
      img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2];
      img.data[o + 3] = c[3];
    }
  cv.getContext("2d")!.putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
  g.drawImage(cv, 0, 0, w, h);
}

function fluidCursor(def: Omit<MarketingCursorDef, "create">,
  o: { lift: (s: MarketingCursorMake["s"]) => number;
    curl: (s: MarketingCursorMake["s"]) => number;
    fade: (s: MarketingCursorMake["s"]) => number; visc: number;
    gain: number; dye: number; hue: (t: number) => number;
    colour: (s: MarketingCursorMake["s"]) => (d: number,
      hue: number) => [number, number, number, number];
    r: (s: MarketingCursorMake["s"]) => number }): MarketingCursorDef {
  return { ...def, create: (m) => {
    const fl = new MarketingFluid(N), px = { x: -1, y: -1 };
    const cv = document.createElement("canvas"); cv.width = N; cv.height = N;
    const img = new ImageData(N, N), col = o.colour(m.s);
    return {
      alive: () => fl.total() > 0.5,
      step(f) {
        stir(fl, f, px, o.r(m.s), o.dye * num(m.s, "density") / 6, o.hue(f.t),
          o.gain);
        fl.step(f.dt, { lift: o.lift(m.s), curl: o.curl(m.s),
          fade: o.fade(m.s),
          damp: 0.35, visc: o.visc });
      },
      draw(g, f) { paint(g, fl, img, cv, f.w, f.h, col); },
    };
  } };
}

export const FLUID_SMOKE = fluidCursor({ id: "fluid-smoke", name: "Smoke",
  kind: "physics", colours: SMOKE,
  about: "Pale smoke pours from the pointer as it moves, rises in soft "
    + "plumes, curls and thins out into wisps before it fades; faster "
    + "moves release more smoke.",
  extras: [
    { key: "density", label: "Density", min: 1, max: 12, step: 1,
      default: 6 },
    { key: "plume", label: "Plume size", min: 6, max: 60, step: 1,
      default: 22 },
    { key: "rise", label: "Rise", min: 0, max: 1, step: 0.05, default: 0.12 },
    { key: "curl", label: "Curl", min: 0, max: 1, step: 0.05, default: 0.6 },
    { key: "linger", label: "Linger", min: 0.5, max: 8, step: 0.1,
      default: 4 }] }, {
  lift: (s) => num(s, "rise") * 90, curl: (s) => num(s, "curl") * 14,
  visc: 0.00002, gain: 2.2,
  fade: (s) => Math.pow(0.02, 1 / num(s, "linger")), dye: 3,
  r: (s) => num(s, "plume") / 640, hue: (t) => 0.5 + Math.sin(t) * 0.5,
  colour: (s) => { const a = rgb(String(s["colour0"]));
    const b = rgb(String(s["colour2"])), w = rgb(String(s["colour1"]));
    return (d, h) => { const k = clamp(d, 0, 1), t = clamp(d * 1.3, 0, 1);
      const u = 0.38 * h * k, al = 232 * clamp((d - 0.015) / 0.5, 0, 1);
      return [0, 1, 2].map((i) => (b[i]! + (a[i]! - b[i]!) * t)
        * (1 - u) + w[i]! * u).concat(al) as [number, number, number,
        number]; }; } });

export const INK_FLUID = fluidCursor({ id: "ink-fluid", name: "Ink fluid",
  kind: "physics", colours: COOL,
  about: "The pointer stirs a pool of ink: moving pushes the fluid and "
    + "leaves coloured dye that swirls, curls into eddies and slowly "
    + "fades; fast flicks roll up into vortices.",
  extras: [
    { key: "density", label: "Dye", min: 1, max: 12, step: 1, default: 7 },
    { key: "radius", label: "Brush", min: 6, max: 60, step: 1, default: 18 },
    { key: "fade", label: "Fade time", min: 1, max: 20, step: 0.5,
      default: 8 },
    { key: "swirl", label: "Swirl", min: 0.2, max: 3, step: 0.1,
      default: 1.4 }] }, {
  lift: () => 0, curl: (s) => num(s, "swirl") * 8, visc: 0.00001,
  gain: 2.6, dye: 2.0,
  fade: (s) => Math.pow(0.05, 1 / num(s, "fade")),
  r: (s) => num(s, "radius") / 640, hue: (t) => (t * 0.12) % 1,
  colour: (s) => { const c = [rgb(String(s["colour0"])),
    rgb(String(s["colour1"])), rgb(String(s["colour2"]))] as const;
    return (d, h) => { const p = h * 2, i = Math.min(1, Math.floor(p));
      const a = c[i]!, b = c[i + 1]!, u = p - i, k = clamp(d, 0, 1);
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u, 235 * Math.sqrt(k)]; }; } });

const RAMP = " .,:;ilt1fCG08@";

export const ASCII_FIELD: MarketingCursorDef = { id: "ascii-field",
  name: "ASCII field", kind: "field", colours: ASCII,
  about: "Your pointer writes heat into a monospaced character grid, "
    + "with a live coordinate readout; the cells under the pointer burn "
    + "in the signal colour, warm cells show denser characters and cool "
    + "back to blank.",
  extras: [
    { key: "cell", label: "Cell", min: 8, max: 28, step: 1, default: 14 },
    { key: "radius", label: "Heat radius", min: 1, max: 12, step: 0.5,
      default: 6 },
    { key: "cool", label: "Cool down", min: 0.3, max: 4, step: 0.1,
      default: 2.4 }],
  create: (m) => {
    const c = num(m.s, "cell");
    const cols = Math.ceil(m.w / c), rows = Math.ceil(m.h / c);
    const heat = new Float32Array(cols * rows);
    let hot = 0;
    return {
      alive: () => hot > 0.02,
      step(f) {
        const R = num(m.s, "radius"), px = f.x / c, py = f.y / c;
        hot = 0;
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const q = j * cols + i;
            if (f.inside) {
              const d = Math.hypot(i + 0.5 - px, j + 0.5 - py);
              if (d < R) heat[q] = Math.max(heat[q]!, 1 - d / R);
            }
            heat[q] = Math.max(0, heat[q]! - f.dt / num(m.s, "cool"));
            hot += heat[q]!;
          }
      },
      draw(g, f) {
        g.font = `700 ${c - 1}px ui-monospace,Menlo,monospace`;
        g.textAlign = "center"; g.textBaseline = "middle";
        const c0 = String(m.s["colour0"]), c1 = String(m.s["colour1"]);
        const c2 = String(m.s["colour2"]);
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const h = heat[j * cols + i]!;
            if (h < 0.04) continue;
            const ch = RAMP[Math.min(RAMP.length - 1,
              Math.floor(h * RAMP.length))]!;
            const x = i * c + c / 2, y = j * c + c / 2;
            if (h > 0.72) { g.shadowColor = c1;
              g.shadowBlur = 8 * g.getTransform().a; }
            g.fillStyle = h > 0.72 ? c1 : h > 0.3
              ? rgba(c2, 0.55 + h * 0.45) : rgba(c0, 0.3 + h * 1.4);
            g.fillText(ch, x, y);
            g.shadowBlur = 0;
          }
        g.textAlign = "left";
        if (f.inside) tag(g, `x ${Math.round(f.x)}  y ${Math.round(f.y)}`,
          f.x + 14, f.y + 14, "rgba(16,21,28,.85)", c1);
      },
    };
  } };

export const MAGNET_LINES: MarketingCursorDef = { id: "magnet-lines",
  name: "Magnet lines", kind: "field", colours: ON_DARK,
  about: "A grid of thin compass needles that all swing to face your "
    + "pointer; the needles closest to it light up in the signal colour "
    + "while the rest stay quiet.",
  extras: [
    { key: "gap", label: "Spacing", min: 14, max: 60, step: 1, default: 30 },
    { key: "len", label: "Needle length", min: 6, max: 40, step: 1,
      default: 16 },
    { key: "near", label: "Light radius", min: 40, max: 300, step: 5,
      default: 120 },
    { key: "ease", label: "Swing speed", min: 2, max: 30, step: 1,
      default: 12 }],
  create: (m) => {
    const gap = num(m.s, "gap");
    const cols = Math.floor(m.w / gap), rows = Math.floor(m.h / gap);
    const ang = new Float32Array(cols * rows).fill(-Math.PI / 2);
    return {
      alive: () => true,
      step(f) {
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const x = (i + 0.5) * gap, y = (j + 0.5) * gap, q = j * cols + i;
            if (!f.inside) continue;
            const want = Math.atan2(f.y - y, f.x - x);
            let d = want - ang[q]!;
            d = Math.atan2(Math.sin(d), Math.cos(d));
            ang[q] = ang[q]! + d * (1 - Math.exp(-num(m.s, "ease") * f.dt));
          }
      },
      draw(g, f) {
        const L = num(m.s, "len") * num(m.s, "size") / 2;
        const near = num(m.s, "near");
        g.lineCap = "round";
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const x = (i + 0.5) * gap, y = (j + 0.5) * gap, a = ang[j * cols
              + i]!;
            const d = f.inside ? Math.hypot(f.x - x, f.y - y) : 1e9;
            const k = clamp(1 - d / near, 0, 1);
            const col = k > 0 ? rgba(mix(String(m.s["colour0"]),
              String(m.s["colour1"]), k), 0.35 + 0.65 * k)
              : rgba(String(m.s["colour2"]), 0.4);
            line(g, x - Math.cos(a) * L, y - Math.sin(a) * L,
              x + Math.cos(a) * L, y + Math.sin(a) * L, col, 1 + k * 1.2);
          }
      },
    };
  } };

export const DOT_GRID_WARP: MarketingCursorDef = { id: "dot-grid-warp",
  name: "Dot grid warp", kind: "lens", colours: WARM,
  about: "A lens slides over the dot grid and spreads the dots under "
    + "your pointer. Inside it, a ruled horizon line banks with the "
    + "direction and speed of your movement and reads out its angle.",
  extras: [
    { key: "gap", label: "Dot gap", min: 12, max: 48, step: 1, default: 24 },
    { key: "lens", label: "Lens radius", min: 40, max: 220, step: 5,
      default: 110 },
    { key: "spread", label: "Spread", min: 0, max: 1.5, step: 0.05,
      default: 0.8 }],
  create: (m) => {
    let bx = -1, by = -1, bank = 0;
    return {
      alive: () => true,
      step(f) {
        if (bx < 0) { bx = f.x; by = f.y; }
        bx = damp(bx, f.x, 16, f.dt); by = damp(by, f.y, 16, f.dt);
        bank = damp(bank, clamp(f.vx / 900, -1, 1) * 0.6 + clamp(f.vy / 900,
          -1, 1) * 0.2, 6, f.dt);
      },
      draw(g, f) {
        const gap = num(m.s, "gap"), R = num(m.s, "lens");
        const c0 = String(m.s["colour0"]), c1 = String(m.s["colour1"]);
        for (let y = gap / 2; y < f.h; y += gap)
          for (let x = gap / 2; x < f.w; x += gap) {
            let dx = x - bx, dy = y - by;
            const d = Math.hypot(dx, dy);
            if (f.inside && d < R) {
              const k = (1 - d / R) ** 2 * num(m.s, "spread") * R * 0.5;
              dx = dx / (d || 1) * k; dy = dy / (d || 1) * k;
              dot(g, x + dx, y + dy, 1.4 + (1 - d / R) * 1.2, c1);
            } else dot(g, x, y, 1.3, rgba(c0, 0.35));
          }
        if (!f.inside) return;
        g.strokeStyle = rgba(c1, 0.7); g.lineWidth = 1.2; g.beginPath();
        g.arc(bx, by, R, 0, TAU); g.stroke();
        g.save(); g.translate(bx, by); g.rotate(bank);
        line(g, -R * 0.8, 0, R * 0.8, 0, c0, 1.4); g.restore();
        tag(g, `${(bank * 57.2958).toFixed(1)}°`, bx + R * 0.6, by - R - 6,
          "rgba(16,21,28,.85)", c0);
      },
    };
  } };
