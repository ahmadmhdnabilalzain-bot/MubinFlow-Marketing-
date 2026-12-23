// WebGL2 plumbing for a look: compile the technique, draw at a time.
import { LOOK_VERTEX, marketingLookFragment } from "./glsl";
import { marketingLookAngle, marketingLookUniforms }
  from "./uniforms";
import type { MarketingLookSchema, MarketingLookSettings }
  from "./schema";
import type { MarketingLookRow, MarketingTechnique } from "./types";

export type MarketingLookRenderer = {
  draw: (timeS: number, v: MarketingLookSettings,
    pointer?: [number, number]) => void;
  /** Frees the program and buffer; the renderer is then spent. */
  dispose: () => void;
};

function compile(gl: WebGL2RenderingContext, type: number,
  src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error("no shader object");
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
    throw new Error(`look failed: ${gl.getShaderInfoLog(sh) ?? ""}`);
  return sh;
}

export function marketingLookRenderer(gl: WebGL2RenderingContext,
  row: MarketingLookRow, t: MarketingTechnique,
  schema: MarketingLookSchema): MarketingLookRenderer {
  const prog = gl.createProgram();
  if (!prog) throw new Error("no program object");
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, LOOK_VERTEX));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER,
    marketingLookFragment(t.body)));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw new Error(`link failed: ${gl.getProgramInfoLog(prog) ?? ""}`);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(
    [-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const buf = gl.getParameter(gl.ARRAY_BUFFER_BINDING) as WebGLBuffer;
  return { draw(timeS, v, pointer = [0.5, 0.5]) {
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const k = marketingLookUniforms(row, t, schema, v);
    const cv = gl.canvas;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform1fv(u("u_s"), k.s);
    gl.uniform3fv(u("u_c"), k.c);
    gl.uniform3f(u("u_b"), ...k.b);
    gl.uniform1f(u("u_n"), k.n);
    gl.uniform1f(u("u_g"), k.g);
    gl.uniform1f(u("u_e"), k.e);
    gl.uniform2f(u("u_m"), pointer[0], pointer[1]);
    gl.uniform2f(u("u_res"), cv.width, cv.height);
    gl.uniform1f(u("u_a"), marketingLookAngle(timeS, k.speed));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }, dispose() {
    gl.useProgram(null);
    gl.getAttachedShaders(prog)?.forEach((s) => gl.deleteShader(s));
    gl.deleteBuffer(buf); gl.deleteProgram(prog);
  } };
}
