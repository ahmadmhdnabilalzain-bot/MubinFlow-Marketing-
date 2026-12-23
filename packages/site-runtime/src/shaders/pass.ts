// Mounts one shader as a full-screen pass inside a host element.
// Three forms, chosen from the environment and never by the caller:
//   live      WebGL draws every frame while the host is on screen.
//   still     reduced motion: one frame at the spec's still time.
//   fallback  no WebGL or data saver: the CSS gradient only.
import { pace } from "./pace";
import { pixelRatioCap, type Env } from "../capabilities";
import { isRtl } from "../capabilities";
import { buildFragment, VERTEX_PASS } from "./glsl";
import { fallbackCss, tierFor } from "./fallback";
import { toVec } from "./material";
import { TIERS, uniformName, type ShaderSpec, type ShaderTier,
  type UniformValue } from "./types";

export type PassState = "live" | "still" | "fallback";

export interface PassHandle<K extends string = string> {
  tier: ShaderTier;
  state: PassState;
  frames: () => number;
  set: (key: K, value: UniformValue) => void;
  stop: () => void;
}

export interface PassOptions<K extends string> {
  source?: TexImageSource;
  values?: Partial<Record<K, UniformValue>>;
}

type GL = WebGLRenderingContext;

function compile(gl: GL, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) ?? "shader failed");
  }
  return s;
}

function program(gl: GL, spec: ShaderSpec, tier: ShaderTier) {
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERTEX_PASS));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER,
    buildFragment(spec, tier)));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(prog) ?? "link failed");
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  return prog;
}

function setUniform(gl: GL, loc: WebGLUniformLocation | null,
  type: string, v: UniformValue): void {
  if (!loc) return;
  const a = toVec(v);
  const n = typeof a === "number" ? [a] : a;
  if (type === "float") gl.uniform1f(loc, n[0]!);
  else if (type === "vec2") gl.uniform2fv(loc, n);
  else if (type === "vec3") gl.uniform3fv(loc, n);
  else gl.uniform4fv(loc, n);
}

function texture(gl: GL, src: TexImageSource): void {
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) {
    gl.texParameteri(gl.TEXTURE_2D, p, v);
  }
}

// Canvas size: device pixels, capped by the tier's pixel budget.
export function canvasSize(cw: number, ch: number, env: Env,
  tier: ShaderTier): [number, number] {
  const t = TIERS[tier];
  let k = pixelRatioCap(env) * t.scale;
  const px = cw * ch * k * k;
  if (px > t.maxPixels) k *= Math.sqrt(t.maxPixels / px);
  return [Math.max(1, Math.round(cw * k)), Math.max(1, Math.round(ch * k))];
}

export function mountPass<K extends string>(host: HTMLElement,
  spec: ShaderSpec<K>, env: Env,
  opts: PassOptions<K> = {}): PassHandle<K> | null {
  const tier = tierFor(env);
  host.style.background = fallbackCss(spec.fallback);
  host.dataset.shader = spec.id;
  host.dataset.shaderTier = tier;
  host.dataset.shaderState = "fallback";
  if (!env.webgl || env.saveData) return null;
  const canvas = host.ownerDocument.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const gl = canvas.getContext("webgl", { antialias: false,
    premultipliedAlpha: true }) as GL | null;
  if (!gl) return null;
  try {
    return run(host, canvas, gl, program(gl, spec as ShaderSpec, tier),
      spec, env, tier, opts as PassOptions<string>) as PassHandle<K>;
  } catch { return null; }
}

function run(host: HTMLElement, canvas: HTMLCanvasElement, gl: GL,
  prog: WebGLProgram, spec: ShaderSpec, env: Env, tier: ShaderTier,
  opts: PassOptions<string>): PassHandle {
  const loc = (n: string) => gl.getUniformLocation(prog, n);
  const still = env.reducedMotion;
  const state: PassState = still ? "still" : "live";
  const t0 = performance.now();
  const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  let pulse = [0.5, 0.5, -1], frames = 0, raf = 0, visible = false;
  let last = 0;
  const rate = pace();
  for (const [k, d] of Object.entries(spec.uniforms)) {
    const v = opts.values?.[k] ?? (d.type === "float" ? d.value[0]! : d.value);
    setUniform(gl, loc(uniformName(k)), d.type, v as UniformValue);
  }
  if (opts.source) texture(gl, opts.source);
  gl.uniform1i(loc("uTex"), 0);
  gl.uniform1f(loc("uHasTex"), opts.source ? 1 : 0);
  gl.uniform1f(loc("uMotion"), still ? 0 : 1);
  gl.uniform1f(loc("uRtl"), isRtl(host) ? 1 : 0);
  const draw = () => {
    const [w, h] = canvasSize(canvas.clientWidth, canvas.clientHeight,
      env, tier).map((v) => Math.max(1, Math.round(v * rate.scale()))) as
      [number, number];
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
    }
    ptr.x += (ptr.tx - ptr.x) * 0.12; ptr.y += (ptr.ty - ptr.y) * 0.12;
    const time = still ? spec.stillTime : (performance.now() - t0) / 1000;
    gl.uniform2f(loc("uRes"), w, h);
    gl.uniform1f(loc("uTime"), time);
    gl.uniform2f(loc("uPointer"), ptr.x, ptr.y);
    gl.uniform3fv(loc("uPulse"), pulse);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    frames++;
  };
  const tick = (now: number) => {
    raf = 0;
    if (!visible) return;
    raf = requestAnimationFrame(tick);
    rate.frame(now);
    if (now - last < 1000 / TIERS[tier].fps - 2) return;
    last = now; draw();
  };
  const onMove = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    ptr.tx = (e.clientX - r.left) / Math.max(1, r.width);
    ptr.ty = 1 - (e.clientY - r.top) / Math.max(1, r.height);
  };
  const onDown = (e: PointerEvent) => {
    onMove(e);
    pulse = [ptr.tx, ptr.ty, (performance.now() - t0) / 1000];
  };
  host.append(canvas);
  host.dataset.shaderState = state;
  const redraw = () => { if (still) draw(); };
  const ro = new ResizeObserver(redraw);
  ro.observe(host);
  if (still) draw();
  const io = new IntersectionObserver((es) => {
    visible = es.some((e) => e.isIntersecting);
    if (visible && !raf && !still) raf = requestAnimationFrame(tick);
  });
  io.observe(host);
  if (spec.pointer && !still) {
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onDown);
  }
  let gone = false;
  const stop = () => {
    if (gone) return;
    gone = true;
    visible = false; cancelAnimationFrame(raf); io.disconnect();
    ro.disconnect(); canvas.remove();
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerdown", onDown);
    host.dataset.shaderState = "fallback";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault(); stop();
  });
  return { tier, state, frames: () => frames, stop,
    set: (k, v) => {
      const d = spec.uniforms[k];
      if (!d) throw new Error(`no uniform ${k} in ${spec.id}`);
      setUniform(gl, loc(uniformName(k)), d.type, v);
      redraw();
    } };
}
