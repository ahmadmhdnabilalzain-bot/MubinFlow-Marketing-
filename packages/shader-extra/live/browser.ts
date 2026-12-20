// Helpers that run inside the page (bundled by esbuild).
export {};
type MF = {
  extraMountShader: (c: HTMLCanvasElement, id: string,
    o?: { settings?: unknown; hints?: unknown }) => { mode: string;
    reason: string | null; frames: number; stop: () => void };
  extraRenderer: (gl: WebGL2RenderingContext, d: unknown) => {
    draw: (t: number, s: Record<string, unknown>) => void };
  extraShaderDefaults: (id: string) => Record<string, unknown>;
  EXTRA_SHADERS: { id: string; stillAt: number }[];
};
declare const MF: MF;

function grab(c: HTMLCanvasElement): Uint8ClampedArray {
  const k = document.createElement("canvas");
  k.width = c.width; k.height = c.height;
  const x = k.getContext("2d")!;
  x.drawImage(c, 0, 0);
  return x.getImageData(0, 0, k.width, k.height).data;
}

function moved(a: Uint8ClampedArray, b: Uint8ClampedArray): number {
  let diff = 0;
  for (let i = 0; i < a.length; i += 4)
    diff += Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!)
      + Math.abs(a[i + 2]! - b[i + 2]!);
  return diff / (a.length / 4) / 3;
}

/** The real runtime, real time: renders, then moves. */
async function check(id: string, w: number, h: number) {
  const c = document.createElement("canvas");
  c.style.width = `${w}px`; c.style.height = `${h}px`;
  document.body.appendChild(c);
  const m = MF.extraMountShader(c, id, { settings: { budget: false } });
  await new Promise((r) => setTimeout(r, 700));
  const a = grab(c);
  await new Promise((r) => setTimeout(r, 1500));
  const b = grab(c);
  const out = { mode: m.mode, reason: m.reason, frames: m.frames,
    moved: moved(b, a) };
  m.stop(); c.remove();
  return out;
}

const shader = (id: string) => MF.EXTRA_SHADERS.find((s) => s.id === id)!;

/** One frame at time t, as a data URL, from the shared renderer. */
function frame(id: string, t: number, w: number, h: number,
  type: string): string {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const gl = c.getContext("webgl2", { preserveDrawingBuffer: true })!;
  MF.extraRenderer(gl, shader(id)).draw(t, MF.extraShaderDefaults(id));
  return c.toDataURL(type, 0.92);
}

/** Mounts with the given options, waits, reports what happened. */
async function mount(id: string, o: unknown, waitMs: number) {
  const c = document.createElement("canvas");
  c.style.width = "320px"; c.style.height = "180px";
  document.body.appendChild(c);
  const m = MF.extraMountShader(c, id, o as never);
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
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const gl = c.getContext("webgl2", { preserveDrawingBuffer: true })!;
  MF.extraRenderer(gl, shader(id)).draw(t,
    { ...MF.extraShaderDefaults(id), ...s });
  const px = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return Array.from(px);
}

Object.assign(globalThis, { LIVE: { check, frame, mount, pixels } });
