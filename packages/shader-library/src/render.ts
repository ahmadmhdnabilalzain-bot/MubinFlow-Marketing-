// WebGL2 plumbing: compile one shader of the library and draw it.
import { palette, type Rgb01 } from "@payroll/marketing-site-shaders";
import { COLOUR_COUNT, LOOP_SECONDS, VERTEX, marketingFragment }
  from "./glsl";
import type { MarketingShaderDef, MarketingShaderSettings }
  from "./types";

export type MarketingRenderer = {
  /** Draws at `timeS` seconds of the loop; returns nothing. */
  draw: (timeS: number, s: MarketingShaderSettings,
    pointer?: { x: number; y: number; k: number }) => void;
  /** Frees the program and buffer; the renderer is then spent. */
  dispose: () => void;
};

function compile(gl: WebGL2RenderingContext, type: number,
  src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("no shader object");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh) ?? "";
    gl.deleteShader(sh);
    throw new Error(`shader failed: ${log}`);
  }
  return sh;
}

function link(gl: WebGL2RenderingContext,
  def: MarketingShaderDef): WebGLProgram {
  const prog = gl.createProgram();
  if (!prog) throw new Error("no program object");
  const parts: WebGLShader[] = [];
  try {
    parts.push(compile(gl, gl.VERTEX_SHADER, VERTEX));
    parts.push(compile(gl, gl.FRAGMENT_SHADER,
      marketingFragment(def.body)));
    parts.forEach((p) => gl.attachShader(prog, p));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      throw new Error(`link failed: ${gl.getProgramInfoLog(prog) ?? ""}`);
    return prog;
  } catch (e) {
    gl.deleteProgram(prog);
    throw e;
  } finally {
    // The program keeps its own copy once linked; free ours.
    parts.forEach((p) => gl.deleteShader(p));
  }
}

function colours(s: MarketingShaderSettings): Float32Array {
  const hexes = Array.from({ length: COLOUR_COUNT },
    (_, i) => String(s[`colour${i}`]));
  const out = new Float32Array(COLOUR_COUNT * 3);
  palette(hexes).forEach((c: Rgb01, i) => out.set(c, i * 3));
  return out;
}

/** A pointer place over the canvas (0..1 from the top left) in the
 * shader's own space, the one `p` of the fragment shader lives in. */
export function marketingPointerPoint(x: number, y: number, w: number,
  h: number, scale: number): [number, number] {
  return [(x * 2 - 1) * (w / h) / scale, (1 - y * 2) / scale];
}

/** The loop angle: a whole 2pi every LOOP_SECONDS at speed 1. */
export const marketingLoopAngle = (timeS: number, speed: number): number =>
  ((timeS * speed) / LOOP_SECONDS) * Math.PI * 2;

export function marketingRenderer(gl: WebGL2RenderingContext,
  def: MarketingShaderDef): MarketingRenderer {
  const prog = link(gl, def);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(
    [-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  return { draw(timeS, s, pointer) {
    const c = gl.canvas;
    gl.viewport(0, 0, c.width, c.height);
    gl.uniform3fv(u("u_c"), colours(s));
    gl.uniform2f(u("u_res"), c.width, c.height);
    gl.uniform1f(u("u_a"), marketingLoopAngle(timeS,
      Number(s["speed"])));
    gl.uniform1f(u("u_scale"), Number(s["scale"]));
    gl.uniform1f(u("u_i"), Number(s["intensity"]));
    gl.uniform1f(u("u_x"), Number(s[def.extra.key]));
    const [px, py] = pointer ? marketingPointerPoint(pointer.x, pointer.y,
      c.width, c.height, Number(s["scale"])) : [0, 0];
    gl.uniform3f(u("u_p"), px, py, pointer ? pointer.k : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }, dispose() {
    // A program still in use is only flagged; let it go first.
    if (gl.getParameter(gl.CURRENT_PROGRAM) === prog) gl.useProgram(null);
    gl.deleteBuffer(buf); gl.deleteProgram(prog);
  } };
}
