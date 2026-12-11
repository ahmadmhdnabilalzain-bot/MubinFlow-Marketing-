// Rung two: WebGL2. The same rules, run as a vertex shader that
// writes the next state into a second buffer (transform feedback),
// then the buffers swap. Still no per-frame CPU work on particles.
import { DRAW_FS, DRAW_VS, UPDATE_FS, UPDATE_VS } from "./glsl";
import { initialState } from "./sim";
import type { Frame, Runner, Start } from "./types";

type GL = WebGL2RenderingContext;

function compile(gl: GL, type: number, src: string): WebGLShader {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
    throw new Error("GLSL: " + gl.getShaderInfoLog(s));
  return s;
}

function program(gl: GL, vs: string, fs: string, tf = false): WebGLProgram {
  const p = gl.createProgram()!;
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  if (tf) gl.transformFeedbackVaryings(p, ["vState"], gl.INTERLEAVED_ATTRIBS);
  gl.bindAttribLocation(p, 0, "aState");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error("GLSL link: " + gl.getProgramInfoLog(p));
  return p;
}

function vao(gl: GL, buf: WebGLBuffer): WebGLVertexArrayObject {
  const v = gl.createVertexArray()!;
  gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
  gl.bindVertexArray(null);
  gl.bindBuffer(gl.ARRAY_BUFFER, null);
  return v;
}

export const startWebgl2: Start = async (canvas, count, aspect, onLost) => {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false,
    premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) throw new Error("no WebGL2");
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    onLost("context lost");
  }, { once: true });
  const up = program(gl, UPDATE_VS, UPDATE_FS, true);
  const dr = program(gl, DRAW_VS, DRAW_FS);
  const bufs = [0, 1].map(() => gl.createBuffer()!);
  bufs.forEach((b, k) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    if (k === 0) {
      gl.bufferData(gl.ARRAY_BUFFER, initialState(count, aspect, 1),
        gl.DYNAMIC_COPY);
    } else gl.bufferData(gl.ARRAY_BUFFER, count * 16, gl.DYNAMIC_COPY);
  });
  const vaos = bufs.map((b) => vao(gl, b));
  const tf = gl.createTransformFeedback()!;
  let cur = 0;
  const run = (f: Frame, active: number, w: number, h: number) => {
    const next = 1 - cur;
    gl.useProgram(up);
    gl.uniform4f(gl.getUniformLocation(up, "uA"), f.dt, f.t, f.aspect, f.dir);
    gl.uniform4f(gl.getUniformLocation(up, "uB"), f.px, f.py,
      f.on ? 1 : 0, active);
    gl.enable(gl.RASTERIZER_DISCARD);
    gl.bindVertexArray(vaos[cur]!);
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, bufs[next]!);
    gl.beginTransformFeedback(gl.POINTS);
    gl.drawArrays(gl.POINTS, 0, active);
    gl.endTransformFeedback();
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
    gl.disable(gl.RASTERIZER_DISCARD);
    cur = next;
    paint(gl, dr, vaos[cur]!, f, active, w, h);
    return true;
  };
  let w = canvas.width, h = canvas.height;
  return {
    rung: "webgl2",
    resize: (nw, nh) => { w = nw; h = nh; },
    frame: (f, active) => run(f, active, w, h),
    readback: async (n) => {
      const out = new Float32Array(n * 4);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[cur]!);
      gl.getBufferSubData(gl.ARRAY_BUFFER, 0, out);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      return out;
    },
    dispose: () => { bufs.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(up); gl.deleteProgram(dr);
      gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  } satisfies Runner;
};

function paint(gl: GL, p: WebGLProgram, v: WebGLVertexArrayObject, f: Frame,
  active: number, w: number, h: number): void {
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
  gl.useProgram(p);
  gl.uniform4f(gl.getUniformLocation(p, "uA"), f.dt, f.t, f.aspect, f.dir);
  gl.uniform1f(gl.getUniformLocation(p, "uSize"), f.sizePx);
  gl.bindVertexArray(v);
  gl.drawArrays(gl.POINTS, 0, active);
}
