// WebGL2 plumbing shared by the renderer: programs, render targets,
// textures and the one full-canvas draw.

export type Prog = { p: WebGLProgram;
  loc: (name: string) => WebGLUniformLocation | null };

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

export function program(gl: WebGL2RenderingContext, vs: string,
  fs: string): Prog {
  const p = gl.createProgram();
  if (!p) throw new Error("no program object");
  const made: WebGLShader[] = [];
  try {
    for (const [type, src] of [[gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs]] as const) {
      made.push(compile(gl, type, src));
      gl.attachShader(p, made.at(-1)!);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
      throw new Error(`link failed: ${gl.getProgramInfoLog(p) ?? ""}`);
  } catch (e) {
    gl.deleteProgram(p);
    throw e;
  } finally {
    for (const sh of made) gl.deleteShader(sh);
  }
  const cache = new Map<string, WebGLUniformLocation | null>();
  const loc = (n: string) => {
    if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n));
    return cache.get(n)!;
  };
  return { p, loc };
}

export function texture(gl: WebGL2RenderingContext): WebGLTexture {
  const t = gl.createTexture();
  if (!t) throw new Error("no texture object");
  gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  return t;
}

export type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer };

export function target(gl: WebGL2RenderingContext, w: number,
  h: number): Target {
  const tex = texture(gl);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA,
    gl.UNSIGNED_BYTE, null);
  const fbo = gl.createFramebuffer();
  if (!fbo) throw new Error("no framebuffer object");
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D, tex, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)
    !== gl.FRAMEBUFFER_COMPLETE) throw new Error("framebuffer incomplete");
  return { tex, fbo };
}

export function bindTex(gl: WebGL2RenderingContext, unit: number,
  t: WebGLTexture | null): void {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, t);
}

/** Draws the triangle that covers the canvas into `fbo` (null: the
 * canvas itself). */
export function drawFull(gl: WebGL2RenderingContext, fbo: WebGLFramebuffer
  | null, w: number, h: number): void {
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.viewport(0, 0, w, h);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
