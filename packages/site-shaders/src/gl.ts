// Minimal WebGL plumbing shared by the page runtime and the headless
// render. Draws one full-screen triangle pair with a preset.
import { colourUniform, VERTEX, type Preset } from "./presets";

export type Pose = { mouse?: [number, number]; scroll?: number };
export type Drawer = { draw: (timeS: number, pose?: Pose) => void;
  /** Gives the card effects their pictures (the atlas). */
  setAtlas: (img: TexImageSource) => void };

function compile(gl: WebGLRenderingContext, type: number,
  src: string): WebGLShader {
  const s = gl.createShader(type);
  if (!s) throw new Error("no shader");
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const why = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(why ?? "shader failed");
  }
  return s;
}

/** The linked program. Its shaders are deleted whether or not it
 * builds; the program keeps what it needs of them. */
function link(gl: WebGLRenderingContext, p: Preset): WebGLProgram {
  const prog = gl.createProgram();
  if (!prog) throw new Error("no program");
  const made: WebGLShader[] = [];
  try {
    for (const [type, src] of [[gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, p.fragment]] as const) {
      const s = compile(gl, type, src);
      made.push(s);
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(prog) ?? "link failed");
  } catch (e) {
    gl.deleteProgram(prog);
    throw e;
  } finally {
    for (const s of made) gl.deleteShader(s);
  }
  return prog;
}

export function makeDrawer(gl: WebGLRenderingContext,
  preset: Preset): Drawer {
  const prog = link(gl, preset);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(
    [-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  gl.uniform3fv(u("u_c"), colourUniform(preset.colours));
  gl.uniform1f(u("u_n"), preset.colours.length);
  const setAtlas = (img: TexImageSource): void => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA,
      gl.UNSIGNED_BYTE, img);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.uniform1i(u("u_tex"), 0);
    gl.uniform1f(u("u_hasTex"), 1);
  };
  return { setAtlas, draw(t: number, pose: Pose = {}) {
    const c = gl.canvas;
    gl.viewport(0, 0, c.width, c.height);
    gl.uniform2f(u("u_res"), c.width, c.height);
    gl.uniform1f(u("u_time"), t);
    gl.uniform2f(u("u_mouse"), pose.mouse?.[0] ?? 0.5,
      pose.mouse?.[1] ?? 0.5);
    gl.uniform1f(u("u_scroll"), pose.scroll ?? 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  } };
}
