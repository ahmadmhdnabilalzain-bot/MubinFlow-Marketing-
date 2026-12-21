// The small WebGL2 layer the three looks share: one full-screen
// triangle, a compiled program, a uniform lookup and a frame loop that
// stops when the host leaves the screen.
export const VERTEX = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

export interface Program {
  gl: WebGL2RenderingContext; prog: WebGLProgram;
  u: (name: string) => WebGLUniformLocation | null;
  /** Free the program and give the context back to the browser. */
  dispose: () => void;
}

export const GL_OPTIONS: WebGLContextAttributes = { alpha: true,
  premultipliedAlpha: true,
  antialias: false };

/** Browsers keep about sixteen contexts; give one back when done. */
export function releaseContext(gl: WebGL2RenderingContext | null): void {
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
}

function compile(gl: WebGL2RenderingContext, type: number,
  src: string): WebGLShader {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) ?? "shader failed");
  }
  return s;
}

export function buildProgram(canvas: HTMLCanvasElement,
  fragment: string): Program | null {
  const gl = canvas.getContext("webgl2", GL_OPTIONS);
  if (!gl) return null;
  try {
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      releaseContext(gl); return null;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return { gl, prog, u: (n) => gl.getUniformLocation(prog, n),
      dispose: () => { gl.deleteProgram(prog); releaseContext(gl); } };
  } catch { releaseContext(gl); return null; }
}

/** Upload a mask as a one-channel-in-red texture on unit 0. */
export function maskTexture(gl: WebGL2RenderingContext, w: number,
  h: number, alpha: Uint8ClampedArray): WebGLTexture {
  const tex = gl.createTexture()!;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const flip = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) flip.set(alpha.subarray((h - 1 - y) * w,
    (h - y) * w), y * w);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED,
    gl.UNSIGNED_BYTE, flip);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
    gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}
