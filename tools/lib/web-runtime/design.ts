// Draws a library design from what the build put on the mount: a still
// under reduced motion or low power, no drawing off screen, the side the
// words sit on from the page's own direction. The page's pause control
// holds its frames like any other block.
import { layer } from "./core";
import { langOf } from "./lang";

const rtl = (el: Element) => (el.closest("[dir]")?.getAttribute("dir")
  ?? (langOf(el) === "ar" ? "rtl" : "ltr")) === "rtl";

const lowPower = () => {
  const n = navigator as any;
  return !!(n.connection?.saveData || (n.deviceMemory ?? 8) <= 2
    || (n.hardwareConcurrency ?? 8) <= 2);
};

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error("the design did not compile");
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(
    [-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(p, "p");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  return p;
}

/** A painter of one time, sized to the canvas as it now is. */
function painter(cv: HTMLCanvasElement, k: any, side: number) {
  const gl = cv.getContext("webgl2", { preserveDrawingBuffer: true });
  if (!gl) throw new Error("no WebGL2");
  const p = program(gl, k.vs, k.fs);
  const u = (n: string) => gl.getUniformLocation(p, n);
  const s = [...k.s];
  if (k.auto) s[12] = side;
  gl.uniform1fv(u("u_s"), s);
  gl.uniform3fv(u("u_c"), k.c);
  gl.uniform3f(u("u_b"), k.b[0], k.b[1], k.b[2]);
  gl.uniform1f(u("u_n"), k.n);
  gl.uniform1f(u("u_g"), k.g);
  gl.uniform1f(u("u_e"), k.e);
  gl.uniform2f(u("u_m"), .5, .5);
  return (t: number) => {
    const dpr = Math.min(k.maxDpr, devicePixelRatio || 1);
    const w = Math.max(1, Math.round(cv.clientWidth * dpr));
    const h = Math.max(1, Math.round(cv.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u("u_res"), w, h);
    gl.uniform1f(u("u_a"), t * k.speed / k.loop * Math.PI * 2);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}

export function mountDesign(host: HTMLElement, k: any, env: any) {
  host.style.background = `rgb(${k.b.map((v: number) =>
    Math.round(v * 255)).join(" ")})`;
  const cv = layer(host);
  const draw = painter(cv, k, rtl(host) ? 1 : 0);
  const still = env.reducedMotion || lowPower();
  let raf = 0, seen = true;
  const tick = (ms: number) => {
    if (seen) draw(ms / 1000);
    raf = requestAnimationFrame(tick);
  };
  draw(k.still);
  if (!still) raf = requestAnimationFrame(tick);
  const io = new IntersectionObserver((es) => {
    seen = es[es.length - 1]!.isIntersecting;
  });
  io.observe(host);
  const ro = new ResizeObserver(() => { if (still) draw(k.still); });
  ro.observe(host);
  return { dispose: () => { cancelAnimationFrame(raf); io.disconnect();
    ro.disconnect(); cv.remove(); } };
}
