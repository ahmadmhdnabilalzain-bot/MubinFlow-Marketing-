// An image that ripples under the pointer, drawn by one fragment
// shader over the image. Pointer coordinates are physical, so a
// mirrored (Arabic) layout needs no change. The <img> stays in the
// page underneath, so
// with reduced motion, a touch screen, no WebGL, a cross-origin image
// without CORS, or a slow frame budget, the plain picture shows.
import type { Env } from "../capabilities";
import { hasWebgl, pixelRatioCap } from "../capabilities";
import { frameLoop, makeBudget } from "./budget";
import { damp } from "./math";

export const HOVER_VERT = "attribute vec2 p;varying vec2 v;void main(){" +
  "v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
export const HOVER_FRAG = `precision mediump float;
uniform sampler2D tex;uniform vec2 m;uniform float k;
varying vec2 v;
void main(){vec2 uv=vec2(v.x,1.-v.y);vec2 g=uv-m;float r=length(g);
float w=sin(r*28.-k*6.)*exp(-r*5.)*k*.03;
uv+=normalize(g+1e-4)*w;
gl_FragColor=texture2D(tex,uv);}`;

export interface HoverDistort { dispose: () => void; slow: () => boolean }

export const distortWanted = (env: Env): boolean =>
  !env.reducedMotion && !env.coarsePointer && env.webgl;

function compile(gl: WebGLRenderingContext, t: number, src: string) {
  const s = gl.createShader(t)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("shader");
  return s;
}

function program(gl: WebGLRenderingContext): WebGLProgram {
  const pr = gl.createProgram()!;
  gl.attachShader(pr, compile(gl, gl.VERTEX_SHADER, HOVER_VERT));
  gl.attachShader(pr, compile(gl, gl.FRAGMENT_SHADER, HOVER_FRAG));
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW);
  const a = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  return pr;
}

function texture(gl: WebGLRenderingContext, img: HTMLImageElement): void {
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) {
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
}

export function mountHoverDistort(img: HTMLImageElement, env: Env):
  HoverDistort | null {
  if (!distortWanted(env) || !img.complete || !img.naturalWidth) return null;
  // Without it the canvas could not pause off screen: keep the picture.
  if (typeof IntersectionObserver !== "function") return null;
  const host = img.parentElement;
  const doc = img.ownerDocument;
  if (!host || !hasWebgl(doc)) return null;
  const canvas = doc.createElement("canvas");
  const gl = canvas.getContext("webgl") as WebGLRenderingContext | null;
  if (!gl) return null;
  try {
    const pr = program(gl);
    texture(gl, img);
    return run(host, canvas, gl, pr, env);
  } catch { return null; }
}

function run(host: HTMLElement, canvas: HTMLCanvasElement,
  gl: WebGLRenderingContext, pr: WebGLProgram, env: Env): HoverDistort {
  const u = (n: string) => gl.getUniformLocation(pr, n);
  const wasStatic = getComputedStyle(host).position === "static";
  if (wasStatic) host.style.position = "relative";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;inline-size:100%;" +
    "block-size:100%;pointer-events:none;opacity:0";
  host.append(canvas);
  const m = { x: .5, y: .5 };
  let k = 0, goal = 0, slow = false, seen = true;
  const loop = frameLoop((_, dt) => {
    k = damp(k, goal, dt, 120);
    const q = pixelRatioCap(env);
    const w = Math.max(1, Math.round(canvas.clientWidth * q));
    const h = Math.max(1, Math.round(canvas.clientHeight * q));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(u("m"), m.x, m.y);
    gl.uniform1f(u("k"), k);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.style.opacity = k > 0.01 || goal ? "1" : "0";
    return seen && (goal > 0 || k > 0.01);
  }, makeBudget(5), () => { slow = true; goal = 0; });
  const io = new IntersectionObserver((es) => {
    seen = es[es.length - 1]!.isIntersecting;
    if (seen) return loop.wake();
    goal = 0; k = 0; canvas.style.opacity = "0";
  });
  io.observe(host);
  const move = (e: PointerEvent) => {
    if (slow || !seen) return;
    const r = host.getBoundingClientRect();
    m.x = (e.clientX - r.left) / r.width;
    m.y = (e.clientY - r.top) / r.height;
    goal = 1; loop.wake();
  };
  const leave = () => { goal = 0; loop.wake(); };
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);
  return {
    slow: () => slow,
    dispose() {
      loop();
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      canvas.remove();
      gl.deleteProgram(pr);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      if (wasStatic) host.style.position = "";
    },
  };
}
