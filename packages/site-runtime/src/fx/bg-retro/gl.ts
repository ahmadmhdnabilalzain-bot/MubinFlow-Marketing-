// A tiny WebGL2 runner: one full-screen triangle, one fragment, the
// uniforms of common.ts. It draws a frame for a given loop angle and
// holds nothing else, so a still is the same call made once.
import { VERTEX, rgb, type RetroSettings } from "./common";

// What a kind needs beyond the shared uniforms: fixed vec3 arrays, and
// one float array worked out on the CPU each frame from the angle.
export interface Extra {
  vec3?: Record<string, Float32Array>;
  frame?: { name: string; fn: (phase: number) => Float32Array };
}

export interface Runner {
  draw: (phase: number) => void;
  resize: (w: number, h: number) => void;
  dispose: () => void;
}

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) ?? "shader failed");
  }
  return s;
}

export function makeRunner(canvas: HTMLCanvasElement, fragment: string,
  s: RetroSettings, keep = false, extra: Extra = {}): Runner | null {
  const gl = canvas.getContext("webgl2", {
    antialias: false, alpha: false, preserveDrawingBuffer: keep,
  }) as WebGL2RenderingContext | null;
  if (!gl) return null;
  try {
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) ?? "link failed");
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    gl.uniform3fv(u("u_c"), new Float32Array(s.colours.flatMap(rgb)));
    for (const [k, v] of Object.entries(extra.vec3 ?? {})) {
      gl.uniform3fv(u(k), v);
    }
    gl.uniform1f(u("u_i"), s.intensity);
    gl.uniform1f(u("u_x"), s.x);
    gl.uniform1f(u("u_cell"), s.cell);
    gl.uniform2f(u("u_p"), s.centre[0], 1 - s.centre[1]);
    return {
      draw(phase) {
        gl.uniform1f(u("u_a"), phase);
        if (extra.frame) {
          gl.uniform1fv(u(extra.frame.name), extra.frame.fn(phase));
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      resize(w, h) {
        canvas.width = Math.max(1, Math.round(w));
        canvas.height = Math.max(1, Math.round(h));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u("u_res"), canvas.width, canvas.height);
      },
      dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
    };
  } catch {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }
}
