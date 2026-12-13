// Headless render of one frame, for tests and for making the static
// fallback picture. Needs a Chromium; returns null when none is found.
import { existsSync } from "node:fs";
import { buildPreset, colourUniform, VERTEX, type PresetName }
  from "./presets";

const CHROMIUM = ["/opt/pw-browsers/chromium",
  process.env["CHROMIUM_PATH"] ?? ""].filter(Boolean);

export const chromiumPath = (): string | null =>
  CHROMIUM.find((p) => existsSync(p)) ?? null;

export type Frame = { width: number; height: number; rgba: number[] };

// Runs in the browser: compile, draw at time t, read pixels back.
function browserDraw(a: { vert: string; frag: string; cols: number[];
  n: number; w: number; h: number; t: number }): number[] | string {
  const c = document.createElement("canvas");
  c.width = a.w; c.height = a.h;
  const gl = c.getContext("webgl", { preserveDrawingBuffer: true });
  if (!gl) return "no-webgl";
  const mk = (ty: number, s: string) => {
    const sh = gl.createShader(ty)!; gl.shaderSource(sh, s);
    gl.compileShader(sh); return sh; };
  const p = gl.createProgram()!;
  gl.attachShader(p, mk(gl.VERTEX_SHADER, a.vert));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, a.frag));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return "link-failed";
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(
    [-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(p, "p");
  gl.enableVertexAttribArray(l);
  gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(p, n);
  gl.uniform3fv(u("u_c"), new Float32Array(a.cols));
  gl.uniform1f(u("u_n"), a.n);
  gl.uniform2f(u("u_res"), a.w, a.h);
  gl.uniform1f(u("u_time"), a.t);
  gl.viewport(0, 0, a.w, a.h);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const px = new Uint8Array(a.w * a.h * 4);
  gl.readPixels(0, 0, a.w, a.h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  return Array.from(px);
}

export async function renderFrame(name: PresetName,
  hexes: readonly string[], size = { w: 64, h: 64 }, t = 0,
): Promise<Frame | null> {
  const exe = chromiumPath();
  if (!exe) return null;
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ executablePath: exe,
    args: ["--no-sandbox", "--use-gl=angle",
      "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  try {
    const pre = buildPreset(name, hexes);
    const page = await browser.newPage();
    // tsx and vitest wrap functions with __name; the page has none
    await page.addInitScript("window.__name = (f) => f;");
    await page.goto("about:blank");
    const out = await page.evaluate(browserDraw, {
      vert: VERTEX, frag: pre.fragment,
      cols: Array.from(colourUniform(pre.colours)),
      n: pre.colours.length, w: size.w, h: size.h, t });
    if (typeof out === "string") return null;
    return { width: size.w, height: size.h, rgba: out };
  } finally { await browser.close(); }
}
