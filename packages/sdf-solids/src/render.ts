// The renderer: one fullscreen triangle per frame, the program for the
// chosen shape and material (compiled once, kept), the page behind it
// as a texture the glass can refract. Draws into the drawing buffer as
// it is; the caller sizes the canvas (see budget.ts).
import { UNIFORMS, VERTEX, solidFragment } from "./glsl";
import { solidNormalise } from "./settings";
import type { MaterialId, ShapeId, SolidImage } from "./types";

type Program = { prog: WebGLProgram;
  at: Record<string, WebGLUniformLocation | null> };

export type SolidRenderer = {
  /** One frame at time t (seconds). `debug` paints march steps. */
  draw(t: number, raw?: unknown, debug?: boolean): void;
  /** The page behind the solid; null clears it (flat paper). */
  setBackdrop(image: SolidImage | null): void;
  /** A picture of a sphere lit by a studio; null uses the palette. */
  setMatcap(image: SolidImage | null): void;
  /** How many programs have been compiled so far. */
  programs(): number;
  dispose(): void;
};

function compile(gl: WebGL2RenderingContext, type: number,
  src: string): WebGLShader {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
    throw new Error(`shader: ${gl.getShaderInfoLog(s) ?? "failed"}`);
  return s;
}

function link(gl: WebGL2RenderingContext, shape: ShapeId,
  material: MaterialId): Program {
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER,
    solidFragment(shape, material)));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw new Error(`link: ${gl.getProgramInfoLog(prog) ?? "failed"}`);
  const at = Object.fromEntries(UNIFORMS.map((u) =>
    [u, gl.getUniformLocation(prog, u === "u_c" ? "u_c[0]" : u)]));
  return { prog, at };
}

const rgb = (hex: string): number[] => [1, 3, 5].map(
  (i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function texture(gl: WebGL2RenderingContext, unit: number) {
  const tex = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA,
    gl.UNSIGNED_BYTE, new Uint8Array([244, 246, 248, 255]));
  return tex;
}

function upload(gl: WebGL2RenderingContext, unit: number,
  tex: WebGLTexture, image: SolidImage): void {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA,
    gl.UNSIGNED_BYTE, image);
}

export function solidRenderer(gl: WebGL2RenderingContext):
  SolidRenderer {
  const cache = new Map<string, Program>();
  const back = texture(gl, 0), cap = texture(gl, 1);
  let hasBack = false, hasCap = false;
  const programFor = (s: ShapeId, m: MaterialId): Program => {
    const key = `${s}/${m}`;
    if (!cache.has(key)) cache.set(key, link(gl, s, m));
    return cache.get(key)!;
  };
  return {
    draw(t, raw = {}, debug = false) {
      const s = solidNormalise(raw);
      const p = programFor(s["shape"] as ShapeId,
        s["material"] as MaterialId);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.useProgram(p.prog);
      const f = (k: string, v: number) => gl.uniform1f(p.at[k]!, v);
      gl.uniform2f(p.at["u_res"]!, gl.drawingBufferWidth,
        gl.drawingBufferHeight);
      gl.uniform3fv(p.at["u_c"]!, [0, 1, 2, 3, 4].flatMap(
        (i) => rgb(s[`colour${i}`] as string)));
      f("u_t", t); f("u_size", s["size"] as number);
      f("u_spin", s["spin"] as number); f("u_tilt", s["tilt"] as number);
      f("u_twist", s["twist"] as number); f("u_bend", s["bend"] as number);
      f("u_taper", s["taper"] as number);
      f("u_light", s["light"] as number); f("u_steps", s["steps"] as number);
      f("u_ior", s["ior"] as number);
      f("u_disp", s["dispersion"] as number);
      f("u_flat", s["transparent"] ? 1 : 0); f("u_debug", debug ? 1 : 0);
      f("u_hasBack", hasBack ? 1 : 0); f("u_hasMatcap", hasCap ? 1 : 0);
      gl.uniform1i(p.at["u_back"]!, 0);
      gl.uniform1i(p.at["u_matcap"]!, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    setBackdrop(image) {
      hasBack = image !== null;
      if (image) upload(gl, 0, back, image);
    },
    setMatcap(image) {
      hasCap = image !== null;
      if (image) upload(gl, 1, cap, image);
    },
    programs: () => cache.size,
    dispose() {
      for (const p of cache.values()) gl.deleteProgram(p.prog);
      cache.clear(); gl.deleteTexture(back); gl.deleteTexture(cap);
    },
  };
}
