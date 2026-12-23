// React (TSX) export of an effect: one self-contained component, no
// library but React. It draws the same box as the HTML snippet (still
// first, live only when it may run) and cleans up when it unmounts.
// The engine, MARKETING_MOUNT, is shared with the Svelte export.

import { pauseButtonSource } from "./pause-button";

/** What both component exports bake in for one preset. */
export type MarketingComponentModel = {
  name: string;
  vs: string;
  fs: string;
  cols: number[];
  n: number;
  /** The CSS gradient still, one value per line. */
  grad: string;
  poster: string | null;
  atlas: string | null;
  scrollRate: number;
  maxDpr: number;
  budget: boolean;
  force: boolean;
};

/** The engine as plain JS text: mfMount(el, C) draws into el and
 * returns the cleanup. Same rules as the HTML snippet's script. */
export const MARKETING_MOUNT = `function mfMount(el: any, C: any): () => void {
  var off: Array<() => void> = [], dead = false, held = false;
  var unpress: any = null;
  function still(why: string) {
    dead = true;
    el.setAttribute("data-fx", "still");
    el.setAttribute("data-why", why);
    var c = el.querySelector("canvas");
    if (c) c.remove();
    if (unpress) unpress();
    var x = gl && gl.getExtension("WEBGL_lose_context");
    if (x) x.loseContext();
  }
  function done() { while (off.length) off.pop()(); }
  var n = navigator, q = matchMedia("(prefers-reduced-motion: reduce)");
  var cv = document.createElement("canvas"), gl: any = null;
  try {
    gl = cv.getContext("webgl", { antialias: false,
      powerPreference: "low-power" });
  } catch (e) { gl = null; }
  var nv: any = n, cn: any = nv.connection || {};
  var low = cn.saveData || (nv.deviceMemory && nv.deviceMemory <= 2) ||
    (n.hardwareConcurrency && n.hardwareConcurrency <= 2);
  if (!gl) { still("no-webgl"); return done; }
  if (q.matches) { still("reduced-motion"); return done; }
  if (low && !C.force) { still("low-power"); return done; }
  function sh(t: number, s: string) {
    var o = gl.createShader(t); gl.shaderSource(o, s);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, 35713)) throw 1;
    return o;
  }
  var P = gl.createProgram();
  try {
    gl.attachShader(P, sh(35633, C.vs));
    gl.attachShader(P, sh(35632, C.fs));
    gl.linkProgram(P);
    if (!gl.getProgramParameter(P, 35714)) throw 1;
  } catch (e) { still("shader-failed"); return done; }
  gl.useProgram(P); gl.bindBuffer(34962, gl.createBuffer());
  gl.bufferData(34962, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    35044);
  var a = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, 5126, false, 0, 0);
  function U(k: string) { return gl.getUniformLocation(P, k); }
  gl.uniform3fv(U("u_c"), new Float32Array(C.cols));
  gl.uniform1f(U("u_n"), C.n);
  var gone = false;
  if (C.atlas) {
    var im = new Image();
    im.onload = function () {
      if (gone) return;
      gl.bindTexture(3553, gl.createTexture());
      gl.texImage2D(3553, 0, 6408, 6408, 5121, im);
      gl.texParameteri(3553, 10241, 9729);
      gl.texParameteri(3553, 10240, 9729);
      gl.texParameteri(3553, 10242, 33071);
      gl.texParameteri(3553, 10243, 33071);
      gl.uniform1i(U("u_tex"), 0); gl.uniform1f(U("u_hasTex"), 1);
    };
    im.src = C.atlas;
  }
  var uT = U("u_time"), uR = U("u_res"), uM = U("u_mouse"),
    uS = U("u_scroll");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  el.appendChild(cv); el.setAttribute("data-fx", "live");
  el.removeAttribute("data-why");
  unpress = mfStop(el, function (on: boolean) {
    held = on; last = 0; if (on) stop(); else go();
  });
  var sc = 1, mx = .5, my = .5, tx = .5, ty = .5, raf = 0, seen = true,
    last = 0, slow: number[] = [], frames = 0, t0 = performance.now();
  function move(e: PointerEvent) {
    var b = el.getBoundingClientRect();
    tx = (e.clientX - b.left) / b.width;
    ty = 1 - (e.clientY - b.top) / b.height;
  }
  el.addEventListener("pointermove", move);
  function size() {
    var d = Math.min(devicePixelRatio || 1, C.maxDpr) * sc;
    var w = Math.max(1, Math.round(el.clientWidth * d)),
      h = Math.max(1, Math.round(el.clientHeight * d));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function lost(e: Event) {
    if (dead) return;
    e.preventDefault(); stop(); still("context-lost");
  }
  cv.addEventListener("webglcontextlost", lost);
  function go() {
    if (dead || held || raf || !seen || document.hidden) return;
    raf = requestAnimationFrame(tick);
  }
  function tick(now: number) {
    raf = 0;
    if (last && now - last < 14.7) { go(); return; }
    size(); mx += (tx - mx) * .08; my += (ty - my) * .08;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uR, cv.width, cv.height);
    gl.uniform1f(uT, (now - t0) / 1000); gl.uniform2f(uM, mx, my);
    gl.uniform1f(uS, (scrollY / innerHeight) * C.scrollRate);
    gl.drawArrays(5, 0, 4); frames++; el.__frames = frames;
    if (C.budget && last) {
      slow.push(now - last > 24 ? 1 : 0);
      if (slow.length > 30) slow.shift();
      if (slow.length >= 30 &&
        slow.reduce(function (x: number, y: number) { return x + y; }) >= 12) {
        if (sc > .55) { sc *= .8; slow = []; }
        else { stop(); still("over-budget"); return; }
      }
    }
    last = now; go();
  }
  function vis() { last = 0; if (document.hidden) stop(); else go(); }
  document.addEventListener("visibilitychange", vis);
  var io: IntersectionObserver | null = null;
  if (window.IntersectionObserver) {
    io = new IntersectionObserver(function (e: any) {
      seen = e[0].isIntersecting; last = 0;
      if (seen) go(); else stop();
    });
    io.observe(el);
  }
  function mq() { if (q.matches) { stop(); still("reduced-motion"); } }
  if (q.addEventListener) q.addEventListener("change", mq);
  go();
  off.push(function () {
    gone = true; stop();
    el.removeEventListener("pointermove", move);
    document.removeEventListener("visibilitychange", vis);
    if (io) io.disconnect();
    if (q.removeEventListener) q.removeEventListener("change", mq);
    cv.removeEventListener("webglcontextlost", lost);
    var x = gl.getExtension("WEBGL_lose_context");
    if (x) x.loseContext();
    cv.remove();
    unpress();
  });
  return done;
}` + "\n\n" + pauseButtonSource(true);

/** Text as a TS array of short strings, one a line. */
export const marketingPiecesTs = (text: string, n = 56): string => "[\n"
  + (text.match(new RegExp(`[^]{1,${n}}`, "g")) ?? []).map(
    (c) => "  " + JSON.stringify(c)).join(",\n") + ',\n].join("")';

/** Numbers eight to a line. */
export const marketingNumbersTs = (v: number[]): string => "[\n" + Array.from(
  { length: Math.ceil(v.length / 8) }, (_, i) => "  " + v.slice(
    i * 8, i * 8 + 8).join(", ")).join(",\n") + ",\n]";

/** Name for the component: mf-fx-orb -> MarketingFxOrb. */
export const marketingComponentName = (name: string): string =>
  "MarketingFx" + name.charAt(0).toUpperCase() + name.slice(1);

/** The React component source (TSX) for one preset. */
export function marketingReactSource(m: MarketingComponentModel): string {
  const cname = marketingComponentName(m.name);
  const grad = m.grad.replace(/\n/g, "").replace(/`/g, "");
  return `// ${cname}: the "${m.name}" effect as a React component.
// Self-contained: only React. Shows the still first and draws live
// only when WebGL is present, no reduced-motion request, no low-power
// hint. Pauses off screen and in a hidden tab; cleans up on unmount.
import { useEffect, useRef, type CSSProperties } from "react";

const VS = ${marketingPiecesTs(m.vs)};
const FS = ${marketingPiecesTs(m.fs)};
const COLS = ${marketingNumbersTs(m.cols)};
const N = ${m.n};
const STILL = ${JSON.stringify(grad)};

export type ${cname}Props = {
  /** The still shown first, instead of the gradient (a url). */
  poster?: string | null;
  /** Card pictures: a 2048 px square of 4 by 3 cells, same origin. */
  atlas?: string | null;
  /** Page-scroll to shader scroll, in cards per screen height. */
  scrollRate?: number;
  /** Widest pixel ratio drawn. */
  maxDpr?: number;
  /** False measures the raw frame rate: no lowering, no still. */
  budget?: boolean;
  /** Draw even when a low-power hint is present. */
  force?: boolean;
  className?: string;
  style?: CSSProperties;
};

${MARKETING_MOUNT}

export function ${cname}({
  poster = ${JSON.stringify(m.poster)},
  atlas = ${JSON.stringify(m.atlas)},
  scrollRate = ${m.scrollRate},
  maxDpr = ${m.maxDpr},
  budget = ${m.budget},
  force = ${m.force},
  className,
  style,
}: ${cname}Props) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    return mfMount(el, { vs: VS, fs: FS, cols: COLS, n: N, atlas,
      scrollRate, maxDpr, budget, force });
  }, [atlas, scrollRate, maxDpr, budget, force]);
  const bg = poster
    ? \`center / cover no-repeat url(\${JSON.stringify(poster)
      .replace(/"/g, "'")}), \${STILL}\` : STILL;
  return (
    <div ref={box} className={className} data-fx="still"
      style={{ position: "relative", overflow: "hidden", width: "100%",
        height: "100%", background: bg, ...style }} />
  );
}

export default ${cname};
`;
}
