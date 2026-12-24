// Mounts the relight on a canvas. The pointer, the lights and the
// settings can change at any time; each change draws one frame. With
// no WebGL2, or once the context is taken away, the photo is drawn as
// it is (mode "still"). The caller's canvas is never replaced, and the
// picture follows its size.
import {
  nextFrame, stopFrame,
} from "../../../tools/lib/governor.mjs";
import {
  FRAGMENT, VERTEX, packLights, settingsUniforms,
} from "./shader";
import { backingSize, watchSeen } from "./budget";
import { clamp, toRgba8 } from "./field";
import type {
  DepthMap, Light, MarketingRaster, Pointer, Settings,
} from "./types";

export interface Relight {
  mode: "webgl2" | "still";
  setPointer(p: Pointer): void;
  setLights(l: readonly Light[]): void;
  setSettings(s: Settings): void;
  stop(): void;
}

function compile(gl: WebGL2RenderingContext): WebGLProgram {
  const mk = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) ?? "shader failed");
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, mk(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(p) ?? "link failed");
  return p;
}

function texture(gl: WebGL2RenderingContext, unit: number, w: number,
  h: number, internal: number, format: number, type: number,
  data: ArrayBufferView): void {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S,
      gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
}

type Ctx = CanvasRenderingContext2D | null;

/** Draws the photo as it is on the caller's canvas. */
function flat(canvas: HTMLCanvasElement, ctx: Ctx,
  image: MarketingRaster): void {
  canvas.width = image.width; canvas.height = image.height;
  ctx?.putImageData(new ImageData(toRgba8(image), image.width,
    image.height), 0, 0);
}

function still(canvas: HTMLCanvasElement, ctx: Ctx,
  image: MarketingRaster): Relight {
  flat(canvas, ctx, image);
  const none = () => undefined;
  return { mode: "still", setPointer: none, setLights: none,
    setSettings: none, stop: none };
}

const letGo = (gl: WebGL2RenderingContext): void =>
  gl.getExtension("WEBGL_lose_context")?.loseContext();

/** Calls `change` when the canvas is laid out anew: a rotation, a
 * resize. Returns a function that stops watching. */
function watchSize(canvas: HTMLCanvasElement,
  change: () => void): () => void {
  const ro = typeof ResizeObserver === "function"
    ? new ResizeObserver(change) : null;
  ro?.observe(canvas);
  globalThis.addEventListener?.("resize", change);
  return () => { ro?.disconnect();
    globalThis.removeEventListener?.("resize", change); };
}

/** Draws `image` lit by its `depth` map; `depth` has the image's size. */
export function mountRelight(canvas: HTMLCanvasElement,
  image: MarketingRaster, depth: DepthMap,
  o: { lights: readonly Light[]; pointer?: Pointer } & Settings):
Relight {
  // The caller's canvas only ever shows the picture: WebGL draws on one
  // of our own, so a fallback never takes the caller's element away.
  const ctx = canvas.getContext("2d");
  const work = document.createElement("canvas");
  const gl = work.getContext("webgl2", { preserveDrawingBuffer: true,
    premultipliedAlpha: false });
  if (!gl) return still(canvas, ctx, image);
  let prog: WebGLProgram;
  try { prog = compile(gl); }
  catch { letGo(gl); return still(canvas, ctx, image); }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  texture(gl, 0, image.width, image.height, gl.RGBA8, gl.RGBA,
    gl.UNSIGNED_BYTE, toRgba8(image));
  texture(gl, 1, depth.width, depth.height, gl.R16F, gl.RED, gl.FLOAT,
    depth.data);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  gl.uniform1i(u("uImage"), 0); gl.uniform1i(u("uDepth"), 1);
  gl.uniform2f(u("uDepthSize"), depth.width, depth.height);
  gl.uniform1f(u("uAspect"), image.height / image.width);
  let st: { lights: readonly Light[]; pointer: Pointer } & Settings =
    { pointer: { x: 0, y: 0 }, ...o };
  const draw = () => {
    for (const [n, v] of Object.entries(settingsUniforms(st)))
      gl.uniform1f(u(n), v);
    gl.uniform2f(u("uPointer"), clamp(st.pointer.x, -1, 1),
      clamp(st.pointer.y, -1, 1));
    const p = packLights(st.lights, image.height / image.width);
    gl.uniform1i(u("uCount"), p.count);
    gl.uniform1iv(u("uKind[0]"), p.kind);
    gl.uniform3fv(u("uPos[0]"), p.pos); gl.uniform3fv(u("uCol[0]"), p.col);
    gl.uniform4fv(u("uPar[0]"), p.par);
    gl.uniform3fv(u("uAxis[0]"), p.axis);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    ctx?.drawImage(work, 0, 0);
  };
  /** Sizes both canvases to the box the picture is shown in now. */
  const fit = () => {
    // as the picture first, so an unstyled canvas measures as it
    canvas.width = image.width; canvas.height = image.height;
    const size = backingSize(image,
      { width: canvas.clientWidth, height: canvas.clientHeight });
    canvas.width = work.width = size.width;
    canvas.height = work.height = size.height;
    gl.viewport(0, 0, size.width, size.height);
    gl.uniform2f(u("uSize"), size.width, size.height);
    draw();
  };
  fit();
  return live(work, gl, { fit, unwatch: watchSize(canvas, () => fit()),
    fallBack: () => flat(canvas, ctx, image),
    apply: (change) => { st = { ...st, ...change }; draw(); } });
}

type Change = Partial<Settings> & { pointer?: Pointer;
  lights?: readonly Light[] };

/** The running relight, which turns into the flat photo if the browser
 * takes its context. */
function live(work: HTMLCanvasElement, gl: WebGL2RenderingContext,
  o: { fit: () => void; unwatch: () => void; fallBack: () => void;
    apply: (change: Change) => void }): Relight {
  let off = false;
  const end = () => {
    off = true;
    o.unwatch();
    work.removeEventListener?.("webglcontextlost", lost);
    letGo(gl);
  };
  const lost = (e: Event) => {
    e.preventDefault();
    if (off) return;
    end();
    o.fallBack();
  };
  work.addEventListener?.("webglcontextlost", lost);
  const change = (c: Change) => { if (!off) o.apply(c); };
  return { get mode() { return off ? "still" as const : "webgl2" as const; },
    setPointer: (p) => change({ pointer: p }),
    setLights: (l) => change({ lights: l }),
    setSettings: (s) => change(s),
    stop() { if (!off) end(); } };
}

/** Follows the pointer over `target`: -1..1 from its centre, eased,
 * still under reduced motion, and paused while unseen. Returns a
 * function that stops it. */
export function trackPointer(target: HTMLElement, r: Relight,
  o: { ease?: number } = {}): () => void {
  const calm = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  const ease = o.ease ?? 0.18;
  let goal = { x: 0, y: 0 }, now = { x: 0, y: 0 }, raf = 0;
  let seen = true;
  const away = () =>
    Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.002;
  const step = () => {
    now = { x: now.x + (goal.x - now.x) * ease,
      y: now.y + (goal.y - now.y) * ease };
    r.setPointer(now);
    raf = away() ? nextFrame(step) : 0;
  };
  // asked for while the page is open: the picture goes back to rest
  const turned = () => {
    if (!calm?.matches) return;
    stopFrame(raf); raf = 0;
    goal = now = { x: 0, y: 0 };
    r.setPointer(now);
  };
  calm?.addEventListener?.("change", turned);
  const move = (e: PointerEvent) => {
    if (calm?.matches) return;
    const b = target.getBoundingClientRect();
    goal = { x: ((e.clientX - b.left) / b.width) * 2 - 1,
      y: ((e.clientY - b.top) / b.height) * 2 - 1 };
    if (!raf && seen) raf = nextFrame(step);
  };
  const unwatch = watchSeen(target, (s) => {
    seen = s;
    if (!seen) { stopFrame(raf); raf = 0; }
    else if (!raf && away()) raf = nextFrame(step);
  });
  target.addEventListener("pointermove", move);
  return () => { target.removeEventListener("pointermove", move);
    unwatch();
    calm?.removeEventListener?.("change", turned);
    if (raf) stopFrame(raf); };
}
