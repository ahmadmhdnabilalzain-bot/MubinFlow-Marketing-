// The live loop: sets each look's uniforms, follows the pointer, and
// draws only while the host is on screen and the tab is visible.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import { pixelRatioCap, type Env } from "../../capabilities";
import { hexToRgb } from "../../../../brand-kit/src/colour";
import { easeStrength } from "./ferro";
import { maskTexture, type Program } from "./gl";
import type { Mask } from "./metal-paint";
import { MAX_BLOBS } from "./metaballs";
import type { Palette } from "./poster";
import { loopAngle, makeBlobs, stepBlobs, toSpace, type Pointer }
  from "./sim";

export type LiquidKind = "metaballs" | "ferro" | "metal";
export interface LiveArgs { host: HTMLElement; canvas: HTMLCanvasElement;
  pg: Program; kind: LiquidKind; pal: Palette; seed: number;
  blobs: number; mask?: Mask | undefined; env: Env; ratio: number;
  onLost?: () => void }
export interface Live { frames: () => number; stop: () => void }

const vec = (hex: string): number[] => hexToRgb(hex).map((v) => v / 255);

function colours(a: LiveArgs): void {
  const { gl, u } = a.pg;
  gl.uniform3fv(u("u_base"), vec(a.pal.base));
  gl.uniform3fv(u("u_mid"), vec(a.pal.mid));
  gl.uniform3fv(u("u_hi"), vec(a.pal.hi));
  gl.uniform3fv(u("u_acc"), vec(a.pal.acc));
  if (a.kind === "metal" && a.mask) {
    maskTexture(gl, a.mask.width, a.mask.height, a.mask.alpha);
    gl.uniform1i(u("u_mask"), 0);
  }
}

function size(a: LiveArgs): void {
  const c = a.canvas, k = Math.min(pixelRatioCap(a.env), a.ratio);
  const w = Math.max(1, Math.round(c.clientWidth * k));
  const h = Math.max(1, Math.round(c.clientHeight * k));
  if (c.width !== w || c.height !== h) {
    c.width = w; c.height = h; a.pg.gl.viewport(0, 0, w, h);
  }
}

export function startLive(a: LiveArgs): Live {
  const { gl, u } = a.pg, pointer: Pointer = { x: 9, y: 9, active: false };
  const aspect = () => a.canvas.width / Math.max(1, Math.min(a.canvas.width,
    a.canvas.height));
  const blobs = makeBlobs(a.seed, a.blobs, 2.2), buf = new Float32Array(
    MAX_BLOBS * 3);
  const st = { t0: -1, last: 0, frames: 0, on: true, vis: true, s: 0,
    raf: 0 };
  colours(a);
  const move = (e: PointerEvent) => {
    const r = a.host.getBoundingClientRect();
    [pointer.x, pointer.y] = toSpace(e.clientX - r.left, e.clientY - r.top,
      r.width, r.height);
    pointer.active = true;
  };
  const leave = () => { pointer.active = false; };
  const draw = (now: number) => {
    st.raf = 0;
    if (!st.on) return;
    if (st.t0 < 0) { st.t0 = now; st.last = now; }
    const t = (now - st.t0) / 1000;
    // a long pause is not a long step
    const dt = Math.min(0.1, (now - st.last) / 1000);
    st.last = now;
    size(a);
    gl.uniform2f(u("u_res"), a.canvas.width, a.canvas.height);
    gl.uniform1f(u("u_a"), loopAngle(t));
    st.s = easeStrength(st.s, pointer.active ? 1 : 0, dt);
    if (a.kind === "metaballs") {
      stepBlobs(blobs, t, dt, aspect(), pointer);
      blobs.forEach((b, i) => buf.set([b.x, b.y, b.r], i * 3));
      gl.uniform3fv(u("u_b"), buf);
      gl.uniform1i(u("u_n"), blobs.length);
    } else {
      gl.uniform2f(u("u_m"), pointer.x, pointer.y);
      gl.uniform1f(u("u_s"), st.s);
    }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    st.frames++;
    schedule();
  };
  const schedule = () => {
    if (st.on && st.vis && !st.raf && !a.host.ownerDocument.hidden) {
      st.raf = nextFrame(draw);
    }
  };
  const io = new IntersectionObserver((es) => {
    st.vis = es.some((e) => e.isIntersecting); schedule();
  });
  io.observe(a.host);
  const doc = a.host.ownerDocument;
  const seen = () => schedule();   // a hidden tab stops the loop; wake it
  const lost = (e: Event) => {
    e.preventDefault(); st.on = false; stopFrame(st.raf);
    st.raf = 0; a.onLost?.();
  };
  doc.addEventListener("visibilitychange", seen);
  a.canvas.addEventListener("webglcontextlost", lost);
  a.host.addEventListener("pointermove", move);
  a.host.addEventListener("pointerleave", leave);
  schedule();
  return { frames: () => st.frames, stop: () => {
    st.on = false; io.disconnect(); stopFrame(st.raf);
    doc.removeEventListener("visibilitychange", seen);
    a.canvas.removeEventListener("webglcontextlost", lost);
    a.host.removeEventListener("pointermove", move);
    a.host.removeEventListener("pointerleave", leave);
  } };
}
