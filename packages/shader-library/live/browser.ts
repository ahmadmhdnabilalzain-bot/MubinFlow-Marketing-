// Helpers that run inside the page (bundled by esbuild).
export {};
type MF = {
  marketingMountShader: (c: HTMLCanvasElement, id: string,
    o?: { settings?: unknown; hints?: unknown }) => { mode: string;
    reason: string | null; frames: number; stop: () => void;
    dispose: () => void };
  marketingRenderer: (gl: WebGL2RenderingContext, d: unknown) => {
    draw: (t: number, s: Record<string, unknown>) => void;
    dispose: () => void };
  marketingShaderSchema: (id: string) => { controls: { key: string;
    default: unknown }[] };
  MARKETING_SHADERS: { id: string; stillAt: number }[];
};
declare const MF: MF;

const defaults = (id: string): Record<string, unknown> =>
  Object.fromEntries(MF.marketingShaderSchema(id).controls
    .map((c) => [c.key, c.default]));

function grab(c: HTMLCanvasElement): Uint8ClampedArray {
  const k = document.createElement("canvas");
  k.width = c.width; k.height = c.height;
  const x = k.getContext("2d")!;
  x.drawImage(c, 0, 0);
  return x.getImageData(0, 0, k.width, k.height).data;
}

function stats(a: Uint8ClampedArray, b: Uint8ClampedArray) {
  let sum = 0, sq = 0, diff = 0;
  const seen = new Set<number>();
  const n = a.length / 4;
  for (let i = 0; i < a.length; i += 4) {
    const l = a[i]! * .3 + a[i + 1]! * .6 + a[i + 2]! * .1;
    sum += l; sq += l * l;
    diff += Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!)
      + Math.abs(a[i + 2]! - b[i + 2]!);
    seen.add((a[i]! >> 4) << 8 | (a[i + 1]! >> 4) << 4 | a[i + 2]! >> 4);
  }
  const mean = sum / n;
  return { std: Math.sqrt(sq / n - mean * mean), colours: seen.size,
    moved: diff / n / 3 };
}

/** The real runtime, real time: renders, is not blank, moves. */
async function check(id: string, w: number, h: number) {
  const c = document.createElement("canvas");
  c.style.width = `${w}px`; c.style.height = `${h}px`;
  document.body.appendChild(c);
  const m = MF.marketingMountShader(c, id,
    { settings: { budget: false } });
  await new Promise((r) => setTimeout(r, 700));
  const a = grab(c);
  await new Promise((r) => setTimeout(r, 1500));
  const b = grab(c);
  const out = { mode: m.mode, reason: m.reason, frames: m.frames,
    ...stats(b, a) };
  m.stop(); c.remove();
  return out;
}

/** A WebGL2 context for one piece of work, released when the work is
 * done or fails: a page that makes many frames must not hoard them. */
function withGl<T>(w: number, h: number,
  work: (gl: WebGL2RenderingContext) => T): T {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const gl = c.getContext("webgl2", { preserveDrawingBuffer: true });
  if (!gl) throw new Error("no webgl2");
  try { return work(gl); }
  finally { gl.getExtension("WEBGL_lose_context")?.loseContext(); }
}

/** One frame at time t, as a data URL, from the shared renderer. */
function frame(id: string, t: number, w: number, h: number,
  type: string): string {
  return withGl(w, h, (gl) => {
    const def = MF.MARKETING_SHADERS.find((s) => s.id === id)!;
    const r = MF.marketingRenderer(gl, def);
    try {
      r.draw(t, defaults(id));
      return (gl.canvas as HTMLCanvasElement).toDataURL(type, 0.92);
    } finally { r.dispose(); }
  });
}

/** Mounts with the given options, waits, reports what happened. */
async function mount(id: string, o: unknown, waitMs: number) {
  const c = document.createElement("canvas");
  c.style.width = "320px"; c.style.height = "180px";
  document.body.appendChild(c);
  const m = MF.marketingMountShader(c, id, o as never);
  await new Promise((r) => setTimeout(r, waitMs));
  const a = m.frames;
  await new Promise((r) => setTimeout(r, 300));
  const out = { mode: m.mode, reason: m.reason, early: a,
    late: m.frames, background: c.style.background };
  m.stop(); c.remove();
  return out;
}

/** Pixels of a small frame, flat RGBA, from the shared renderer. */
function pixels(id: string, t: number, s: Record<string, unknown>,
  w: number, h: number): number[] {
  return withGl(w, h, (gl) => {
    const def = MF.MARKETING_SHADERS.find((d) => d.id === id)!;
    const r = MF.marketingRenderer(gl, def);
    try {
      r.draw(t, { ...defaults(id), ...s });
      const px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return Array.from(px);
    } finally { r.dispose(); }
  });
}

/** Frames drawn while a mount is scrolled away, and once it is back. */
async function offscreen(id: string) {
  const c = document.createElement("canvas");
  c.style.cssText = "display:block;width:320px;height:180px";
  document.body.append(c);
  const m = MF.marketingMountShader(c, id, { settings: { budget: false } });
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  await wait(300);
  c.style.marginTop = "5000px";
  await wait(300);
  const gone = m.frames;
  await wait(500);
  const later = m.frames;
  c.style.marginTop = "0";
  await wait(500);
  const back = m.frames;
  m.dispose(); c.remove();
  return { gone, later, back };
}

/** Forces the browser to take the context away from a live mount. */
async function lose(id: string) {
  const c = document.createElement("canvas");
  c.style.width = "320px"; c.style.height = "180px";
  document.body.appendChild(c);
  const m = MF.marketingMountShader(c, id, { settings: { budget: false } });
  await new Promise((r) => setTimeout(r, 400));
  const before = m.frames;
  c.getContext("webgl2")!.getExtension("WEBGL_lose_context")!
    .loseContext();
  await new Promise((r) => setTimeout(r, 400));
  const out = { before, mode: m.mode, reason: m.reason,
    background: c.style.background, after: m.frames };
  await new Promise((r) => setTimeout(r, 400));
  const out2 = { ...out, later: m.frames };
  m.dispose(); c.remove();
  return out2;
}

/** After dispose(), how many of the GL objects the mount made live on. */
async function dispose(id: string) {
  const c = document.createElement("canvas");
  c.style.width = "320px"; c.style.height = "180px";
  const gl = c.getContext("webgl2", { preserveDrawingBuffer: true })!;
  const made: [string, unknown][] = [];
  for (const k of ["Program", "Shader", "Buffer"] as const) {
    type Make = (...a: unknown[]) => unknown;
    const g = gl as never as Record<string, Make>;
    const orig = g[`create${k}`]!.bind(gl);
    g[`create${k}`] = (...a) => { const o = orig(...a);
      made.push([k, o]); return o; };
  }
  document.body.appendChild(c);
  const m = MF.marketingMountShader(c, id, { settings: { budget: false } });
  await new Promise((r) => setTimeout(r, 300));
  const during = made.filter(([k, o]) => alive(gl, k, o)).length;
  m.dispose();
  const after = made.filter(([k, o]) => alive(gl, k, o)).length;
  c.remove();
  return { made: made.length, during, after,
    kinds: made.filter(([k, o]) => alive(gl, k, o)).map(([k]) => k) };
}
const alive = (gl: WebGL2RenderingContext, k: string, o: unknown) =>
  k === "Program" ? gl.isProgram(o as WebGLProgram)
    : k === "Shader" ? gl.isShader(o as WebGLShader)
      : gl.isBuffer(o as WebGLBuffer);

Object.assign(globalThis, { LIVE: { check, frame, mount, offscreen,
  pixels, lose,
  dispose } });
