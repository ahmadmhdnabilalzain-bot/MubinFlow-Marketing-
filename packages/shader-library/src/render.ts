// WebGL2 plumbing: compile one shader of the library and draw it.
import { palette, type Rgb01 } from "@payroll/marketing-site-shaders";
import { COLOUR_COUNT, LOOP_SECONDS, VERTEX, marketingFragment }
  from "./glsl";
import type { MarketingShaderDef, MarketingShaderSettings }
  from "./types";

export type MarketingRenderer = {
  /** Draws at `timeS` seconds of the loop; returns nothing. */
  draw: (timeS: number, s: MarketingShaderSettings) => void;
};

function compile(gl: WebGL2RenderingContext, type: number,
  src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("no shader object");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
    throw new Error(`shader failed: ${gl.getShaderInfoLog(sh) ?? ""}`);
  return sh;
}

function link(gl: WebGL2RenderingContext,
  def: MarketingShaderDef): WebGLProgram {
  const prog = gl.createProgram();
  if (!prog) throw new Error("no program object");
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER,
    marketingFragment(def.body)));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw new Error(`link failed: ${gl.getProgramInfoLog(prog) ?? ""}`);
  return prog;
}

function colours(s: MarketingShaderSettings): Float32Array {
  const hexes = Array.from({ length: COLOUR_COUNT },
    (_, i) => String(s[`colour${i}`]));
  const out = new Float32Array(COLOUR_COUNT * 3);
  palette(hexes).forEach((c: Rgb01, i) => out.set(c, i * 3));
  return out;
}

/** The loop angle: a whole 2pi every LOOP_SECONDS at speed 1. */
export const marketingLoopAngle = (timeS: number, speed: number): number =>
  ((timeS * speed) / LOOP_SECONDS) * Math.PI * 2;

export function marketingRenderer(gl: WebGL2RenderingContext,
  def: MarketingShaderDef): MarketingRenderer {
  const prog = link(gl, def);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(
    [-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  return { draw(timeS, s) {
    const c = gl.canvas;
    gl.viewport(0, 0, c.width, c.height);
    gl.uniform3fv(u("u_c"), colours(s));
    gl.uniform2f(u("u_res"), c.width, c.height);
    gl.uniform1f(u("u_a"), marketingLoopAngle(timeS,
      Number(s["speed"])));
    gl.uniform1f(u("u_scale"), Number(s["scale"]));
    gl.uniform1f(u("u_i"), Number(s["intensity"]));
    gl.uniform1f(u("u_x"), Number(s[def.extra.key]));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  } };
}
