// @ts-nocheck
import { useEffect, useRef } from "react";
import { addPropertyControls, ControlType } from "framer";

function mfEmbed(box, sc, opt) {
  var o = { scale: 1, dpi: 1.5, fps: 60, lazyLoad: true, production: true };
  for (var k in opt) if (opt[k] != null) o[k] = opt[k];
  var cv, gl, pr, raf = 0, vis = false, built = false, last = -1e9;
  var n = 0, mx = .5, my = .5, io, stopped = false;
  var rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var set = function (m) { box.dataset.mfMode = m; };
  var u = function (s) { return gl.getUniformLocation(pr, s); };
  box.style.background = sc.fallback;
  set("waiting");
  function fail(why) {
    if (!o.production) console.warn("mfEmbed: " + why);
    if (cv) cv.remove();
    cv = null; set("gradient");
  }
  function link() {
    pr = gl.createProgram();
    [[35633, "#version 300 es\nin vec2 p;void main(){gl_Position="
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
  function sync() {
    cancelAnimationFrame(raf); raf = 0;
    if (cv && !rm && vis && !document.hidden && !stopped)
      raf = requestAnimationFrame(tick);
  }
  function init() {
    if (built) return;
    built = true;
    cv = document.createElement("canvas");
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
    gl = cv.getContext("webgl2");
    if (!gl) return fail("no WebGL2");
    if (!link()) return;
    box.appendChild(cv);
    if (rm) { draw(sc.still); set("still"); } else set("shader");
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
  if (window.IntersectionObserver) {
    io = new IntersectionObserver(look); io.observe(box);
    if (!o.lazyLoad) init();
  } else { vis = true; init(); sync(); }
  return function () {
    stopped = true; sync(); if (io) io.disconnect();
    box.removeEventListener("pointermove", move);
    document.removeEventListener("visibilitychange", sync);
    if (cv) { cv.remove(); var x = gl.getExtension("WEBGL_lose_context");
      if (x) x.loseContext(); }
  };
}

const SCENE = {"fs":"#version 300 es\nprecision mediump float;\nuniform vec2 u_res; uniform float u_t; uniform vec2 u_m;\nuniform vec3 u_a; uniform vec3 u_b;\nout vec4 o;\nvoid main() {\n  vec2 q = gl_FragCoord.xy / u_res;\n  float w = sin(q.x * 7.0 + u_t) * 0.5 + 0.5;\n  w += sin(q.y * 5.0 - u_t * 2.0 + q.x * 3.0) * 0.25;\n  float d = length(q - u_m);\n  o = vec4(mix(u_a, u_b, clamp(w * 0.7 + 0.3 - d * 0.3, 0.0, 1.0)), 1.0);\n}","fallback":"linear-gradient(160deg, #e9d3a6, #1f7a7a)","loop":8,"speed":1,"still":1.5,"u":{"u_a":[0.91,0.83,0.65],"u_b":[0.12,0.48,0.48]}};

export default function DuneWave(props) {
  const { style, scale, dpi, fps, lazyLoad, production } = props;
  const ref = useRef(null);
  useEffect(() => mfEmbed(ref.current, SCENE,
    { scale, dpi, fps, lazyLoad, production }), [scale, dpi, fps, lazyLoad, production]);
  return <div ref={ref} style={{ position: "relative",
    overflow: "hidden", width: "100%", height: "100%", ...style }} />;
}

DuneWave.defaultProps = { width: 480, height: 320, scale: 0.5,
  dpi: 1, fps: 30, lazyLoad: false,
  production: true };

addPropertyControls(DuneWave, {
  scale: { type: ControlType.Number, title: "Scale", min: 0.25, max: 2,
    step: 0.25 },
  dpi: { type: ControlType.Number, title: "Pixel ratio", min: 1, max: 3,
    step: 0.5 },
  fps: { type: ControlType.Number, title: "Frame rate", min: 1, max: 120,
    step: 1 },
  lazyLoad: { type: ControlType.Boolean, title: "Lazy load" },
  production: { type: ControlType.Boolean, title: "Production" },
});
