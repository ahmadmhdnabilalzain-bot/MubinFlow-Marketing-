// Page script for the bg-retro browser test. Every picture comes from
// the real `mountBgRetro` / `bgRetroPoster`; numbers come back as plain
// objects so the test never moves whole frames across the bridge.
import {
  RETRO_KINDS, bgRetroPoster, mountBgRetro, type RetroKind,
} from "../src/fx/bg-retro";
import { LOOP_SECONDS, POSTER_PHASE } from "../src/fx/bg-retro/common";
import { makeBudget } from "../src/interact/budget";
import type { Env } from "../src/capabilities";

const DESK: Env = { reducedMotion: false, coarsePointer: false,
  saveData: false, webgl: true, lowMemory: false, width: 1440, dpr: 1 };
const PHONE: Env = { ...DESK, coarsePointer: true, width: 375, dpr: 3 };
const envOf = (tier: string, reduced = false): Env =>
  ({ ...(tier === "phone" ? PHONE : DESK), reducedMotion: reduced });

function host(w: number, h: number): HTMLElement {
  const el = document.createElement("div");
  el.style.cssText = `position:relative;width:${w}px;height:${h}px`;
  document.body.appendChild(el);
  return el;
}

function read(c: HTMLCanvasElement): Uint8Array {
  const gl = c.getContext("webgl2")!, buf = new Uint8Array(
    gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
  gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight,
    gl.RGBA, gl.UNSIGNED_BYTE, buf);
  return buf;
}

function diff(a: Uint8Array, b: Uint8Array) {
  let sum = 0, over = 0;
  const n = a.length / 4;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(Math.abs(a[i]! - b[i]!),
      Math.abs(a[i + 1]! - b[i + 1]!), Math.abs(a[i + 2]! - b[i + 2]!));
    sum += d; if (d > 8) over++;
  }
  return { mean: sum / n, over: over / n };
}

const stats = (a: Uint8Array) => {
  let s = 0, q = 0, lit = 0;
  const n = a.length / 4;
  for (let i = 0; i < a.length; i += 4) {
    const v = (a[i]! + a[i + 1]! + a[i + 2]!) / 3;
    s += v; q += v * v; if (v > 40) lit++;
  }
  const m = s / n;
  return { mean: m, std: Math.sqrt(Math.max(0, q / n - m * m)),
    lit: lit / n };
};

// Mount with the loop stopped so only our draws reach the buffer.
function still(kind: RetroKind, w: number, h: number, tier = "desk") {
  const el = host(w, h);
  const m = mountBgRetro(el, envOf(tier), { kind })!;
  m.stop();
  return { el, m };
}

const api = {
  kinds: async () => [...RETRO_KINDS],
  // One frame at two moments of the clock, compared.
  async compare(kind: RetroKind, a: number, b: number) {
    const { el, m } = still(kind, 960, 540);
    m.renderAt(a); const A = read(m.canvas).slice();
    m.renderAt(b); const B = read(m.canvas);
    const out = { ...diff(A, B), a: stats(A) };
    m.dispose(); el.remove();
    return out;
  },
  // The poster against the live picture at the poster angle.
  async poster(kind: RetroKind) {
    const uri = bgRetroPoster({ kind }, 480, 270)!;
    const img = new Image(); img.src = uri; await img.decode();
    const c = document.createElement("canvas");
    c.width = 480; c.height = 270;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    const p = g.getImageData(0, 0, 480, 270).data;
    const el = host(480, 270);
    const m = mountBgRetro(el, { ...DESK, dpr: 1 }, { kind, cell: 4 })!;
    m.stop(); m.renderAt(POSTER_PHASE * LOOP_SECONDS / (Math.PI * 2));
    const live = read(m.canvas);
    const gl = m.canvas.getContext("webgl2")!;
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    m.dispose(); el.remove();
    return { prefix: uri.slice(0, 22), size: uri.length, stats: stats(
      new Uint8Array(p.buffer)), liveSize: [w, h], liveStats: stats(live) };
  },
  // Mean time of one draw, finished on the GPU, per tier.
  async cost(kind: RetroKind, tier: string, w: number, h: number) {
    const { el, m } = still(kind, w, h, tier);
    const gl = m.canvas.getContext("webgl2")!, px = new Uint8Array(4);
    const times: number[] = [];
    for (let i = 0; i < 40; i++) {
      const t0 = performance.now();
      m.renderAt(i * 0.37);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      times.push(performance.now() - t0);
    }
    times.sort((x, y) => x - y);
    const out = { median: times[20]!, p90: times[36]!,
      canvas: [m.canvas.width, m.canvas.height] };
    m.dispose(); el.remove();
    return out;
  },
  // The real loop, real budget: frames run, nothing steps down.
  async loop(kind: RetroKind, tier: string, ms: number, w: number,
    h: number) {
    const el = host(w, h), budget = makeBudget(4);
    const m = mountBgRetro(el, envOf(tier), { kind }, budget)!;
    const wait = (t: number) => new Promise((r) => setTimeout(r, t));
    await wait(ms);
    // then for the window to be full, however long this machine takes
    while (m.mode === "live" && m.frames < 30) await wait(100);
    const out = { mode: m.mode, frames: m.frames, steps: m.steps,
      scale: m.scale, over: budget.over() };
    m.dispose(); el.remove();
    return out;
  },
  // A mounted background left on the page, for screenshots.
  async show(kind: RetroKind, reduced: boolean) {
    document.body.innerHTML = "";
    const el = host(480, 270);
    const m = mountBgRetro(el, envOf("desk", reduced), { kind })!;
    (window as unknown as { __m: unknown }).__m = m;
    return { mode: m.mode, frames: m.frames };
  },
  async frames() {
    const m = (window as unknown as { __m: { frames: number } }).__m;
    return m.frames;
  },
  // No WebGL: no canvas, the CSS gradient stays.
  async noWebgl(kind: RetroKind) {
    const el = host(300, 200);
    const m = mountBgRetro(el, { ...DESK, webgl: false }, { kind });
    const out = { mounted: m !== null, canvases:
      el.querySelectorAll("canvas").length, bg: el.style.background };
    el.remove();
    return out;
  },
  async slow(kind: RetroKind) {
    const el = host(480, 270), budget = makeBudget(-1, 6);
    const m = mountBgRetro(el, DESK, { kind }, budget)!;
    await new Promise((r) => setTimeout(r, 900));
    const out = { steps: m.steps, mode: m.mode, scale: m.scale };
    m.dispose(); el.remove();
    return out;
  },
};
(window as unknown as { __br: typeof api }).__br = api;
