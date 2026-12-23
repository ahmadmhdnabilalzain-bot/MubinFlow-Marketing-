// The feedback loop on the GPU: two half-float buffers swap each
// frame (read the last, write the next), then the loop and the source
// beneath it are shown on the canvas. Same formulas as feedback.ts.
import { parseColour } from "@payroll/marketing-layer-stack";
import { MAX_SEGMENTS, type FeedbackParams, type Segment }
  from "./feedback";

const HEAD = "#version 300 es\nprecision highp float;\n";
const VERT = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;
const STEP = HEAD + `
uniform sampler2D u_prev, u_src;
uniform vec2 u_res, u_drift;
uniform float u_decay, u_zoom, u_rot, u_inject, u_shift, u_radius, u_str;
uniform vec3 u_col;
uniform vec4 u_seg[${MAX_SEGMENTS}];
uniform int u_n;
out vec4 o;
vec3 hue(vec3 c, float t) {
  float k = inversesqrt(3.), dt = (c.r + c.g + c.b) * k;
  vec3 cr = k * vec3(c.b - c.g, c.r - c.b, c.g - c.r);
  return clamp(c * cos(t) + cr * sin(t) + k * dt * (1. - cos(t)), 0., 1.);
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float a = u_res.x / u_res.y;
  vec2 d = (uv - .5) * vec2(a, 1.);
  vec2 s = vec2(d.x * cos(u_rot) + d.y * sin(u_rot),
    -d.x * sin(u_rot) + d.y * cos(u_rot)) / u_zoom;
  vec2 su = vec2(s.x / a, s.y) + .5 - u_drift;
  bool in_ = all(greaterThanEqual(su, vec2(0.))) && all(lessThanEqual(su,
    vec2(1.)));
  vec3 r = in_ ? texture(u_prev, su).rgb * u_decay : vec3(0.);
  r = hue(r, u_shift);
  float b = 0.;
  vec2 p = vec2(uv.x * a, uv.y);
  for (int i = 0; i < ${MAX_SEGMENTS}; i++) {
    if (i >= u_n) break;
    vec2 e0 = vec2(u_seg[i].x * a, u_seg[i].y);
    vec2 e1 = vec2(u_seg[i].z * a, u_seg[i].w);
    vec2 e = e1 - e0;
    float len = dot(e, e);
    float t = len > 0. ? clamp(dot(p - e0, e) / len, 0., 1.) : 0.;
    b += u_str * exp(-pow(length(p - e0 - e * t) / u_radius, 2.));
  }
  vec3 add = clamp(texture(u_src, uv).rgb * u_inject + u_col
    * clamp(b, 0., 1.), 0., 1.);
  o = vec4(1. - (1. - r) * (1. - add), 1.);
}`;
const SHOW = HEAD + `
uniform sampler2D u_prev, u_src;
uniform vec2 u_res;
uniform float u_base;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec3 b = texture(u_src, uv).rgb * u_base;
  o = vec4(1. - (1. - b) * (1. - texture(u_prev, uv).rgb), 1.);
}`;

type Prog = { p: WebGLProgram; loc: (n: string) => WebGLUniformLocation };

function make(gl: WebGL2RenderingContext, fs: string): Prog {
  const p = gl.createProgram()!;
  for (const [t, src] of [[gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, fs]] as [number, string][]) {
    const sh = gl.createShader(t)!;
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      throw new Error(`shader failed: ${gl.getShaderInfoLog(sh) ?? ""}`);
    gl.attachShader(p, sh);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(`link failed: ${gl.getProgramInfoLog(p) ?? ""}`);
  return { p, loc: (n) => gl.getUniformLocation(p, n)! };
}

function tex(gl: WebGL2RenderingContext, w: number, h: number,
  float: boolean): WebGLTexture {
  const t = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as [number, number][])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA,
    gl.HALF_FLOAT, null);
  return t;
}

export class GlFeedback {
  private gl: WebGL2RenderingContext;
  private step: Prog; private show: Prog;
  private t: WebGLTexture[]; private f: WebGLFramebuffer[];
  private srcTex: WebGLTexture; private cur = 0;
  constructor(readonly canvas: HTMLCanvasElement, readonly w: number,
    readonly h: number) {
    const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true });
    if (!gl) throw new Error("WebGL2 is not available");
    if (!gl.getExtension("EXT_color_buffer_float"))
      throw new Error("float render targets are not available");
    this.gl = gl;
    this.step = make(gl, STEP); this.show = make(gl, SHOW);
    this.t = [tex(gl, w, h, true), tex(gl, w, h, true)];
    this.f = this.t.map((t) => {
      const fb = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D, t, 0);
      return fb;
    });
    this.srcTex = tex(gl, 1, 1, false);
    this.setSource(null);
    this.reset();
  }
  /** Lets the context go, and with it every buffer and program. */
  dispose(): void {
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  reset(): void {
    const gl = this.gl;
    for (const fb of this.f) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    }
  }
  /** The source picture, or null for black; stretched to the canvas. */
  setSource(s: TexImageSource | null): void {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.srcTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    if (s) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA,
      gl.UNSIGNED_BYTE, s);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA,
      gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  private bind(p: Prog, prev: WebGLTexture): void {
    const gl = this.gl;
    gl.useProgram(p.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, prev);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.srcTex);
    gl.uniform1i(p.loc("u_prev"), 0); gl.uniform1i(p.loc("u_src"), 1);
    gl.uniform2f(p.loc("u_res"), this.w, this.h);
  }
  /** One frame: the loop steps, then the canvas shows it. */
  frame(segs: readonly Segment[], p: FeedbackParams): void {
    const gl = this.gl, S = this.step, nx = 1 - this.cur;
    gl.viewport(0, 0, this.w, this.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.f[nx]!);
    this.bind(S, this.t[this.cur]!);
    const col = parseColour(p.colour) ?? [1, 1, 1, 1];
    gl.uniform1f(S.loc("u_decay"), p.decay);
    gl.uniform1f(S.loc("u_zoom"), p.zoom);
    gl.uniform1f(S.loc("u_rot"), p.rotate * Math.PI / 180);
    gl.uniform1f(S.loc("u_shift"), p.shift * Math.PI / 180);
    gl.uniform1f(S.loc("u_inject"), p.inject);
    gl.uniform1f(S.loc("u_radius"), p.radius);
    gl.uniform1f(S.loc("u_str"), p.strength);
    gl.uniform2f(S.loc("u_drift"), p.driftX, p.driftY);
    gl.uniform3f(S.loc("u_col"), col[0], col[1], col[2]);
    gl.uniform1i(S.loc("u_n"), segs.length);
    const flat = new Float32Array(MAX_SEGMENTS * 4);
    segs.forEach((g, i) => flat.set([g.x0, g.y0, g.x1, g.y1], i * 4));
    gl.uniform4fv(S.loc("u_seg"), flat);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.cur = nx;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.bind(this.show, this.t[nx]!);
    gl.uniform1f(this.show.loc("u_base"), p.base);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  /** The shown frame as RGBA bytes, top row first. */
  read(): Uint8ClampedArray {
    const gl = this.gl, raw = new Uint8Array(this.w * this.h * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(0, 0, this.w, this.h, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    const out = new Uint8ClampedArray(raw.length), row = this.w * 4;
    for (let y = 0; y < this.h; y++)
      out.set(raw.subarray((this.h - 1 - y) * row, (this.h - y) * row),
        y * row);
    return out;
  }
}
