// A gradient and noise background drawn by one fragment shader. The CSS
// gradient is set first, so the same colours show if WebGL is missing,
// motion is reduced or the page is still loading.
import {
  nextFrame, stopFrame,
} from "../../../tools/lib/governor.mjs";
import { pixelRatioCap, type Env } from "./capabilities";
import { pauseButton } from "../../site-shaders/src/pause-button";
import { hexToRgb } from "../../brand-kit/src/colour";

export const VERTEX = "attribute vec2 p;void main(){gl_Position=" +
  "vec4(p,0.,1.);}";

export const FRAGMENT = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec3 a;uniform vec3 b;uniform vec3 c;
float h(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5453);}
float n(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 u=gl_FragCoord.xy/r;float w=n(u*3.+t*.05)*.5+n(u*6.-t*.03)*.25;
vec3 col=mix(a,b,smoothstep(0.,1.,u.y+w*.4-.2));
col=mix(col,c,smoothstep(.55,1.,n(u*2.+vec2(t*.04,0.))));
col+=(h(gl_FragCoord.xy+t)-.5)*.03;gl_FragColor=vec4(col,1.);}`;

export const gradientCss = (cols: [string, string, string?]): string =>
  `linear-gradient(160deg, ${cols[0]}, ${cols[1]}` +
  (cols[2] ? `, ${cols[2]})` : ")");

const vec = (hex: string): [number, number, number] =>
  hexToRgb(hex).map((v) => v / 255) as [number, number, number];

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(s) ?? "shader failed");
  }
  return s;
}

export interface ShaderBg { frames: () => number; stop: () => void }

export function mountShaderBg(host: HTMLElement, env: Env,
  cols: [string, string, string?]): ShaderBg | null {
  host.style.background = gradientCss(cols);
  if (!env.webgl || env.saveData) return null;
  const canvas = host.ownerDocument.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const gl = canvas.getContext("webgl") as WebGLRenderingContext | null;
  if (!gl) return null;
  try {
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    return run(host, canvas, gl, prog, env, cols);
  } catch { return null; }
}

function bind(gl: WebGLRenderingContext, prog: WebGLProgram,
  cols: [string, string, string?]): (n: string) => WebGLUniformLocation | null {
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(
    [-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  gl.uniform3fv(u("a"), vec(cols[0]));
  gl.uniform3fv(u("b"), vec(cols[1]));
  gl.uniform3fv(u("c"), vec(cols[2] ?? cols[1]));
  return u;
}

function paint(canvas: HTMLCanvasElement, gl: WebGLRenderingContext,
  u: (n: string) => WebGLUniformLocation | null, env: Env, now: number) {
  const k = pixelRatioCap(env);
  const w = Math.max(1, Math.round(canvas.clientWidth * k));
  const h = Math.max(1, Math.round(canvas.clientHeight * k));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
  }
  gl.uniform2f(u("r"), w, h);
  gl.uniform1f(u("t"), env.reducedMotion ? 0 : now / 1000);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function run(host: HTMLElement, canvas: HTMLCanvasElement,
  gl: WebGLRenderingContext, prog: WebGLProgram, env: Env,
  cols: [string, string, string?]): ShaderBg {
  const u = bind(gl, prog, cols);
  host.append(canvas);
  let frames = 0, raf = 0, visible = false, paused = false;
  const draw = (now: number) => {
    paint(canvas, gl, u, env, now);
    frames++;
    raf = 0;
    if (visible && !paused && !env.reducedMotion) {
      raf = nextFrame(draw);
    }
  };
  const io = new IntersectionObserver((es) => {
    visible = es.some((e) => e.isIntersecting);
    if (visible && !raf) raf = nextFrame(draw);
  });
  io.observe(host);
  // a resting picture is painted again when the box changes size
  const ro = new ResizeObserver(() => {
    if (visible && !raf) raf = nextFrame(draw);
  });
  ro.observe(host);
  // it drifts with no end, so the visitor can stop it
  const unpress = env.reducedMotion ? () => undefined
    : pauseButton(host, (on) => {
      paused = on;
      if (!on && visible && !raf) raf = nextFrame(draw);
    });
  let gone = false;
  const stop = () => {
    if (gone) return;
    gone = true;
    visible = false;
    stopFrame(raf);
    io.disconnect();
    ro.disconnect();
    unpress();
    canvas.remove();
    gl.deleteProgram(prog);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    stop();
  });
  return { frames: () => frames, stop };
}
