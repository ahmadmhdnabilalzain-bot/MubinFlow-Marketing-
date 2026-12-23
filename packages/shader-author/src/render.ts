// The browser side: compile the assembled passes and draw them in
// order, each pass into a texture the next one reads as `prev()`, the
// last one onto the canvas. One full-frame triangle, WebGL2.
import { DEFAULT_COLOURS, VERTEX, controlUniform, hexToRgb } from "./glsl";
import type { AssembledPass, ShaderControl } from "./types";

export type Drawer = { ok: true;
  draw: (a: number, values: Record<string, number>,
    colours?: readonly string[]) => void;
  dispose: () => void }
  | { ok: false; pass: number; log: string };

type Built = { prog: WebGLProgram; fb: WebGLFramebuffer | null;
  tex: WebGLTexture | null };

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src); gl.compileShader(s);
  if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return { s, log: "" };
  const log = gl.getShaderInfoLog(s) ?? "compile failed";
  gl.deleteShader(s);
  return { s: null, log };
}

function program(gl: WebGL2RenderingContext, src: string) {
  const v = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const f = compile(gl, gl.FRAGMENT_SHADER, src);
  const drop = () => [v.s, f.s].forEach((s) => { if (s) gl.deleteShader(s); });
  if (!v.s || !f.s) { drop(); return { prog: null, log: v.log || f.log }; }
  const prog = gl.createProgram()!;
  gl.attachShader(prog, v.s); gl.attachShader(prog, f.s);
  gl.bindAttribLocation(prog, 0, "p");
  gl.linkProgram(prog);
  // Flagged here, freed with the program.
  drop();
  if (gl.getProgramParameter(prog, gl.LINK_STATUS)) return { prog, log: "" };
  const log = gl.getProgramInfoLog(prog) ?? "link failed";
  gl.deleteProgram(prog);
  return { prog: null, log };
}

function target(gl: WebGL2RenderingContext, w: number, h: number) {
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA,
    gl.UNSIGNED_BYTE, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  const fb = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D, tex, 0);
  return { tex, fb };
}

function triangle(gl: WebGL2RenderingContext): WebGLBuffer {
  const buffer = gl.createBuffer()!;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return buffer;
}

function free(gl: WebGL2RenderingContext, built: Built[]): void {
  built.forEach((b) => {
    gl.deleteProgram(b.prog); if (b.fb) gl.deleteFramebuffer(b.fb);
    if (b.tex) gl.deleteTexture(b.tex); });
}

function buildAll(gl: WebGL2RenderingContext, passes: AssembledPass[])
  : Built[] | { pass: number; log: string } {
  const built: Built[] = [];
  for (const [i, p] of passes.entries()) {
    const r = program(gl, p.source);
    if (!r.prog) { free(gl, built); return { pass: i, log: r.log }; }
    const last = i === passes.length - 1;
    built.push({ prog: r.prog, ...(last ? { fb: null, tex: null }
      : target(gl, gl.canvas.width, gl.canvas.height)) });
  }
  return built;
}

export function authoredRenderer(gl: WebGL2RenderingContext,
  passes: AssembledPass[], controls: ShaderControl[]): Drawer {
  const built = buildAll(gl, passes);
  if (!Array.isArray(built)) return { ok: false, ...built };
  const buffer = triangle(gl);
  const draw = (a: number, values: Record<string, number>,
    colours: readonly string[] = DEFAULT_COLOURS) => {
    const rgb = colours.flatMap(hexToRgb);
    built.forEach((b, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb);
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.useProgram(b.prog);
      uniforms(gl, b.prog, a, values, rgb, controls);
      if (i > 0) { gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, built[i - 1]!.tex);
        gl.uniform1i(gl.getUniformLocation(b.prog, "u_prev"), 0); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  };
  const dispose = () => { free(gl, built); gl.deleteBuffer(buffer); };
  return { ok: true, draw, dispose };
}

function uniforms(gl: WebGL2RenderingContext, prog: WebGLProgram, a: number,
  values: Record<string, number>, rgb: number[], controls: ShaderControl[]) {
  const at = (n: string) => gl.getUniformLocation(prog, n);
  gl.uniform1f(at("u_a"), a);
  gl.uniform2f(at("u_res"), gl.canvas.width, gl.canvas.height);
  gl.uniform1f(at("u_i"), 1);
  gl.uniform3fv(at("u_c"), rgb);
  for (const c of controls)
    gl.uniform1f(at(controlUniform(c)), values[c.key] ?? c.default);
}
