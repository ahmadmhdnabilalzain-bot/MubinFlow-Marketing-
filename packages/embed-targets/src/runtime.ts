// The runtime every target carries: plain JavaScript as text, so it
// pastes into a page, a component or a code embed with nothing to
// install. mfEmbed(box, scene, options) returns a function that stops
// it. It draws live only with WebGL2 and no reduced-motion request;
// otherwise it keeps a still frame or the CSS fallback. It builds the
// canvas on first sight when lazyLoad is on, pauses off screen and in
// a hidden tab, caps the frame rate and the pixel ratio, and cleans up.
// box.dataset.mfMode says what it is doing: waiting, shader, still or
// gradient; mfFrames counts the frames drawn.
import { transformSync } from "esbuild";
import { clientLine } from "../../../org/client-arabic/lines";
import { PAUSE_STYLE } from "../../site-shaders/src/pause-button";
import { PAUSE_PATHS, PAUSE_SVG } from "../../site-shaders/src/pause-icon";

/** The stop button's two gated words, as a list in the page's code. */
const words = (l: "en" | "ar"): string => JSON.stringify(
  ["pause", "play"].map((k) => clientLine(`ui-words.${k}`)[l]));

// Written here to be read; a pasted page carries it minified, so that
// the runtime stays a small part of the client's page.
const small = (t: string): string =>
  transformSync(t, { minify: true, lineLimit: 78 }).code.trim();

export const RUNTIME_SOURCE = small(`function mfEmbed(box, sc, opt) {
  var d = { scale: 1, dpi: 1.5, fps: 60, lazyLoad: true, production: true };
  var r = { scale: [.25, 2], dpi: [1, 3], fps: [1, 120] }, o = {}, k;
  for (k in d) o[k] = opt && opt[k] != null ? opt[k] : d[k];
  for (k in r) if (!(o[k] >= r[k][0] && o[k] <= r[k][1])) o[k] = d[k];
  var cv, gl, pr, raf = 0, vis = false, built = false, last = -1e9;
  var n = 0, mx = .5, my = .5, io, stopped = false;
  var want = null, btn;
  var ws = /^ar/i.test(document.documentElement.lang)
    ? ${words("ar")} : ${words("en")};
  var IC = ${JSON.stringify(PAUSE_PATHS)};
  var LOOK = ${JSON.stringify(PAUSE_STYLE)};
  var mq = matchMedia("(prefers-reduced-motion: reduce)"), rm = mq.matches;
  var set = function (m) { box.dataset.mfMode = m; };
  var u = function (s) { return gl.getUniformLocation(pr, s); };
  box.style.background = sc.fallback;
  set("waiting");
  function lose() {
    var x = gl && gl.getExtension("WEBGL_lose_context");
    if (x) x.loseContext();
  }
  function fail(why) {
    if (!o.production) console.warn("mfEmbed: " + why);
    if (cv) cv.remove();
    lose(); cv = null; set("gradient");
  }
  function link() {
    pr = gl.createProgram();
    [[35633, "#version 300 es\\nin vec2 p;void main(){gl_Position="
      + "vec4(p,0,1);}"], [35632, sc.fs]].forEach(function (s) {
      var h = gl.createShader(s[0]);
      gl.shaderSource(h, s[1]); gl.compileShader(h); gl.attachShader(pr, h);
    });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, 35714)) return fail("shader: "
      + gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    gl.bindBuffer(34962, gl.createBuffer());
    gl.bufferData(34962, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      35044);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, 5126, false, 0, 0);
    for (var s in sc.u) gl["uniform" + sc.u[s].length + "fv"](u(s), sc.u[s]);
    return true;
  }
  function draw(t) {
    var d = Math.min(o.dpi, devicePixelRatio || 1) * o.scale;
    var w = Math.max(1, Math.round(box.clientWidth * d));
    var h = Math.max(1, Math.round(box.clientHeight * d));
    if (cv.width != w || cv.height != h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u("u_res"), w, h); gl.uniform2f(u("u_m"), mx, my);
    gl.uniform1f(u("u_t"), t * sc.speed / sc.loop * 6.2831853);
    gl.drawArrays(5, 0, 4);
    box.dataset.mfFrames = ++n;
  }
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (now - last < 1000 / o.fps - 2) return;
    last = now; draw(now / 1000);
  }
  function runs() { return want === null ? !rm : want; }
  function sync() {
    cancelAnimationFrame(raf); raf = 0;
    if (cv && runs() && vis && !document.hidden && !stopped)
      raf = requestAnimationFrame(tick);
  }
  function show() {
    if (!cv) return;
    if (rm && want === null) draw(sc.still);
    set(runs() ? "shader" : "still");
    if (btn) face();
    sync();
  }
  function calm() { rm = mq.matches; show(); }
  function face() {
    var v = ws[+!runs()];
    btn.innerHTML = '${PAUSE_SVG}<path d="' + IC[+!runs()] + '"/>';
    btn.title = v;
    btn.setAttribute("aria-label", v);
  }
  function stopButton() {
    btn = document.createElement("button");
    btn.type = "button";
    btn.style.cssText = LOOK;
    btn.onclick = function () { want = !runs(); show(); };
    box.appendChild(btn);
  }
  function init() {
    if (built) return;
    built = true;
    cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    gl = cv.getContext("webgl2");
    if (!gl) return fail("no WebGL2");
    if (!link()) return;
    box.appendChild(cv);
    stopButton();
    show();
  }
  function look(e) {
    vis = e[e.length - 1].isIntersecting;
    if (vis) init();
    sync();
  }
  function move(e) {
    var r = box.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width;
    my = 1 - (e.clientY - r.top) / r.height;
  }
  box.addEventListener("pointermove", move);
  document.addEventListener("visibilitychange", sync);
  if (mq.addEventListener) mq.addEventListener("change", calm);
  if (window.IntersectionObserver) {
    io = new IntersectionObserver(look); io.observe(box);
    if (!o.lazyLoad) init();
  } else { vis = true; init(); sync(); }
  return function () {
    stopped = true; sync(); if (io) io.disconnect();
    box.removeEventListener("pointermove", move);
    document.removeEventListener("visibilitychange", sync);
    if (mq.removeEventListener) mq.removeEventListener("change", calm);
    if (btn) btn.remove();
    if (cv) { cv.remove(); lose(); }
  };
}`);
