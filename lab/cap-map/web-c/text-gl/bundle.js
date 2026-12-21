var TG = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // <stdin>
  var stdin_exports = {};
  __export(stdin_exports, {
    RAMP: () => RAMP,
    WARP_FRAG: () => WARP_FRAG,
    WARP_VERT: () => WARP_VERT,
    asciiRows: () => asciiRows,
    baselineY: () => baselineY,
    density: () => density,
    detectEnv: () => detectEnv,
    lineHeightPx: () => lineHeightPx,
    makeSwarm: () => makeSwarm,
    mountTextGl: () => mountTextGl,
    rasterise: () => rasterise,
    samplePoints: () => samplePoints,
    spread: () => spread,
    stepSwarm: () => stepSwarm,
    textGlWanted: () => textGlWanted,
    wrapLines: () => wrapLines
  });

  // src/interact/budget.ts
  function makeBudget(ms = 4, windowSize = 30) {
    const ring = [];
    return {
      ms,
      record(workMs) {
        ring.push(workMs > ms);
        if (ring.length > windowSize) ring.shift();
      },
      over: () => ring.filter(Boolean).length,
      tooSlow: () => ring.length >= windowSize && ring.filter(Boolean).length > windowSize / 2,
      reset: () => {
        ring.length = 0;
      }
    };
  }
  function frameLoop(work, budget, onSlow) {
    let raf = 0, last = 0, dead = false;
    const tick = (now) => {
      raf = 0;
      if (dead) return;
      const t0 = performance.now();
      const keep = work(now, last ? now - last : 16);
      last = now;
      budget.record(performance.now() - t0);
      if (budget.tooSlow()) {
        budget.reset();
        onSlow?.();
      }
      if (keep) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const wake = () => {
      if (!raf && !dead) raf = requestAnimationFrame(tick);
    };
    wake();
    return Object.assign((() => {
      dead = true;
      cancelAnimationFrame(raf);
    }), { wake });
  }

  // src/interact/math.ts
  function damp(cur, target, dt, halfLife) {
    return target + (cur - target) * Math.pow(0.5, dt / halfLife);
  }

  // src/fx/text-gl/ascii.ts
  var RAMP = " .:-=+*#%@";
  function density(rgba, w, h, cols, rows) {
    const out = new Float32Array(cols * rows);
    const cw = w / cols, ch = h / rows;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) out[j * cols + i] = cellInk(rgba, w, h, i * cw, j * ch, cw, ch);
    }
    return out;
  }
  function cellInk(rgba, w, h, x0, y0, cw, ch) {
    const xa = Math.floor(x0), xb = Math.min(w, Math.ceil(x0 + cw));
    const ya = Math.floor(y0), yb = Math.min(h, Math.ceil(y0 + ch));
    let sum = 0, n = 0;
    for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) {
      sum += rgba[(y * w + x) * 4 + 3] / 255;
      n++;
    }
    return n ? sum / n : 0;
  }
  function noise(i, j, tick) {
    let h = Math.imul(i + 1, 374761393) ^ Math.imul(j + 1, 668265263) ^ Math.imul(tick + 1, 2147483647);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }
  function asciiRows(dens, cols, rows, ramp = RAMP, m = null, k = 0, t = 0) {
    const out = [];
    const tick = Math.floor(t * 9);
    for (let j = 0; j < rows; j++) {
      let row = "";
      for (let i = 0; i < cols; i++) {
        let v = dens[j * cols + i];
        if (m && k > 0) v = boil(v, i / cols, j / rows, m, k, i, j, tick);
        row += ramp[Math.min(
          ramp.length - 1,
          Math.round(v * (ramp.length - 1))
        )];
      }
      out.push(row);
    }
    return out;
  }
  function boil(v, u, w, m, k, i, j, tick) {
    const f = Math.exp(-((u - m.x) ** 2 * 2.2 + (w - m.y) ** 2 * 9) * 14) * k;
    if (f < 0.02) return v;
    const n = noise(i, j, tick);
    return Math.max(0, Math.min(1, v + (n - 0.35) * 0.9 * f));
  }
  function drawAscii(ctx, rows, cellW, cellH, colour, font) {
    const { width, height } = ctx.canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.font = font;
    ctx.fillStyle = colour;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c !== " ") ctx.fillText(c, i * cellW, j * cellH);
      }
    });
  }

  // src/scenes/math.ts
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // src/fx/text-gl/assemble.ts
  function inkCount(rgba, w, h) {
    let n = 0;
    for (let i = 3; i < w * h * 4; i += 4) if (rgba[i] >= 128) n++;
    return n;
  }
  function autoStep(ink, max) {
    return Math.max(1, Math.ceil(Math.sqrt(ink / Math.max(1, max))));
  }
  function samplePoints(rgba, w, h, max, seed = 7) {
    const step = autoStep(inkCount(rgba, w, h), max), r = rng(seed);
    const out = [];
    for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
      const px2 = Math.min(w - 1, x + Math.floor(r() * step));
      const py = Math.min(h - 1, y + Math.floor(r() * step));
      if (rgba[(py * w + px2) * 4 + 3] >= 128 && out.length < max * 2) {
        out.push(px2, py);
      }
    }
    return Float32Array.from(out);
  }
  function makeSwarm(tgt, w, h, seed = 11) {
    const n = tgt.length / 2, r = rng(seed);
    const pos = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      pos[i * 2] = r() * w;
      pos[i * 2 + 1] = r() * h;
    }
    return { n, pos, vel: new Float32Array(n * 2), tgt };
  }
  function stepSwarm(s, dt, push) {
    const d = Math.min(dt, 0.033), drag = Math.exp(-14 * d);
    for (let i = 0; i < s.n; i++) {
      const ix = i * 2, iy = ix + 1;
      let ax = (s.tgt[ix] - s.pos[ix]) * 60;
      let ay = (s.tgt[iy] - s.pos[iy]) * 60;
      if (push) {
        const dx = s.pos[ix] - push.x, dy = s.pos[iy] - push.y;
        const q = dx * dx + dy * dy;
        if (q < push.radius ** 2 && q > 1e-3) {
          const f = (1 - Math.sqrt(q) / push.radius) * push.force / Math.sqrt(q);
          ax += dx * f;
          ay += dy * f;
        }
      }
      s.vel[ix] = (s.vel[ix] + ax * d) * drag;
      s.vel[iy] = (s.vel[iy] + ay * d) * drag;
      s.pos[ix] += s.vel[ix] * d;
      s.pos[iy] += s.vel[iy] * d;
    }
  }
  function spread(s) {
    let sum = 0;
    for (let i = 0; i < s.n; i++) {
      sum += Math.hypot(
        s.tgt[i * 2] - s.pos[i * 2],
        s.tgt[i * 2 + 1] - s.pos[i * 2 + 1]
      );
    }
    return s.n ? sum / s.n : 0;
  }
  function drawSwarm(ctx, s, colour, size) {
    const { width, height } = ctx.canvas;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = colour;
    const o = size / 2;
    for (let i = 0; i < s.n; i++) {
      ctx.fillRect(s.pos[i * 2] - o, s.pos[i * 2 + 1] - o, size, size);
    }
  }

  // src/capabilities.ts
  function hasWebgl(doc = document) {
    try {
      const c = doc.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      return false;
    }
  }
  function detectEnv(win = window) {
    const mq = (q) => win.matchMedia(q).matches;
    const nav = win.navigator;
    return {
      reducedMotion: mq("(prefers-reduced-motion: reduce)"),
      coarsePointer: mq("(pointer: coarse)"),
      saveData: nav.connection?.saveData === true || mq("(prefers-reduced-data: reduce)"),
      webgl: hasWebgl(win.document),
      lowMemory: (nav.deviceMemory ?? 8) <= 2,
      width: win.innerWidth,
      dpr: win.devicePixelRatio || 1
    };
  }
  function pixelRatioCap(env) {
    const phone = env.coarsePointer || env.width < 700;
    return Math.min(env.dpr, phone ? 1.5 : 2);
  }

  // src/fx/text-gl/rasterise.ts
  function wrapLines(text, measure, maxWidth) {
    const out = [];
    let line = "";
    for (const w of text.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${w}` : w;
      if (line && measure(next) > maxWidth) {
        out.push(line);
        line = w;
      } else line = next;
    }
    if (line) out.push(line);
    return out;
  }
  function lineHeightPx(raw, fontSize) {
    const n = parseFloat(raw);
    if (!Number.isFinite(n)) return fontSize * 1.2;
    return /px$/.test(raw) ? n : n * fontSize;
  }
  function baselineY(top, lineH, ascent, descent) {
    return top + (lineH - (ascent + descent)) / 2 + ascent;
  }
  function fontShorthand(p, scale) {
    const px2 = parseFloat(p.fontSize) * scale;
    return `${p.fontStyle} ${p.fontWeight} ${px2}px ${p.fontFamily}`;
  }
  function transformText(text, mode) {
    if (mode === "uppercase") return text.toUpperCase();
    if (mode === "lowercase") return text.toLowerCase();
    return text;
  }
  function sideOf(align, dir) {
    const rtl = dir === "rtl";
    if (align === "center") return "center";
    if (align === "right" || align === "end" && !rtl || align === "start" && rtl) return "right";
    return "left";
  }
  var px = (v) => parseFloat(v) || 0;
  function metrics(ctx, size) {
    const m = ctx.measureText("Hx");
    return {
      a: m.fontBoundingBoxAscent ?? size * 0.8,
      d: m.fontBoundingBoxDescent ?? size * 0.2
    };
  }
  function rasterise(el, env) {
    const cs = getComputedStyle(el), r = el.getBoundingClientRect();
    const scale = pixelRatioCap(env);
    const canvas = el.ownerDocument.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(r.width * scale));
    canvas.height = Math.max(1, Math.ceil(r.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.font = fontShorthand(cs, scale);
    ctx.direction = cs.direction === "rtl" ? "rtl" : "ltr";
    const ls = parseFloat(cs.letterSpacing);
    if (Number.isFinite(ls) && "letterSpacing" in ctx) {
      ctx.letterSpacing = `${ls * scale}px`;
    }
    const padL = px(cs.paddingLeft), padR = px(cs.paddingRight);
    const inner = (r.width - padL - padR) * scale;
    const text = transformText(
      (el.textContent ?? "").trim(),
      cs.textTransform
    );
    const lines = wrapLines(text, (s) => ctx.measureText(s).width, inner);
    const lh = lineHeightPx(cs.lineHeight, px(cs.fontSize)) * scale;
    const { a, d } = metrics(ctx, px(cs.fontSize) * scale);
    const side = sideOf(cs.textAlign, cs.direction);
    const x = side === "left" ? padL * scale : side === "right" ? (r.width - padR) * scale : padL * scale + inner / 2;
    ctx.textAlign = side;
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = cs.color;
    const top = px(cs.paddingTop) * scale;
    lines.forEach((ln, i) => ctx.fillText(ln, x, baselineY(top + i * lh, lh, a, d)));
    return { canvas, cssW: r.width, cssH: r.height, scale, lines };
  }

  // src/fx/text-gl/warp.ts
  var WARP_VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  var WARP_FRAG = `precision mediump float;
uniform sampler2D tex;uniform vec2 m;uniform vec2 a;uniform float k,t;
varying vec2 v;
void main(){
vec2 g=(v-m)*a;float r=length(g);
float f=exp(-r*r*14.)*k;
vec2 d=g/(r+1e-4)*f*.07/a;
float w=sin(r*38.-t*3.)*f*.012;
vec2 q=v-d+vec2(0.,w);float s=f*.004;
vec4 cr=texture2D(tex,q+vec2(s,0.)),cg=texture2D(tex,q),
cb=texture2D(tex,q-vec2(s,0.));
gl_FragColor=vec4(cr.r,cg.g,cb.b,max(cr.a,max(cg.a,cb.a)));}`;
  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("shader");
    return s;
  }
  function link(gl) {
    const pr = gl.createProgram();
    gl.attachShader(pr, compile(gl, gl.VERTEX_SHADER, WARP_VERT));
    gl.attachShader(pr, compile(gl, gl.FRAGMENT_SHADER, WARP_FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link");
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return pr;
  }
  function upload(gl, source) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    for (const [k, v] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]
    ]) {
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
    return tex;
  }
  function createWarp(canvas, source) {
    const gl = canvas.getContext("webgl", {
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      alpha: true
    });
    if (!gl) return null;
    try {
      const pr = link(gl), tex = upload(gl, source);
      const u = (n) => gl.getUniformLocation(pr, n);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u("a"), canvas.width / canvas.height, 1);
      return {
        draw(m, k, t) {
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform2f(u("m"), m.x, 1 - m.y);
          gl.uniform1f(u("k"), k);
          gl.uniform1f(u("t"), t);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
        dispose() {
          gl.deleteTexture(tex);
          gl.deleteProgram(pr);
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      };
    } catch {
      return null;
    }
  }

  // src/fx/text-gl/index.ts
  var textGlWanted = (env) => !env.reducedMotion && env.webgl;
  function asciiPainter(r, canvas, o, colour) {
    const ctx = canvas.getContext("2d");
    const cellW = (o.cell ?? 8) * r.scale, cellH = cellW * 1.9;
    const cols = Math.max(1, Math.round(canvas.width / cellW));
    const rows = Math.max(1, Math.round(canvas.height / cellH));
    const src = r.canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
    const dens = density(src.data, canvas.width, canvas.height, cols, rows);
    const font = `${cellH * 0.9}px ui-monospace,Menlo,Consolas,monospace`;
    const w = canvas.width / cols, h = canvas.height / rows;
    return {
      frame(now, _dt, m, k) {
        drawAscii(ctx, asciiRows(
          dens,
          cols,
          rows,
          o.ramp ?? RAMP,
          m,
          k,
          now / 1e3
        ), w, h, colour, font);
        return k > 0.01;
      },
      dispose() {
      }
    };
  }
  function assemblePainter(r, canvas, o, colour) {
    const ctx = canvas.getContext("2d");
    const px2 = r.canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
    const pts = samplePoints(
      px2,
      canvas.width,
      canvas.height,
      o.maxPoints ?? 5e3,
      o.seed ?? 7
    );
    const s = makeSwarm(pts, canvas.width, canvas.height, o.seed ?? 11);
    const size = Math.max(1.5, 1.4 * r.scale);
    return {
      frame(_now, dt, m, k) {
        const push = m && k > 0.01 ? {
          x: m.x * canvas.width,
          y: m.y * canvas.height,
          radius: 70 * r.scale,
          force: 5200 * r.scale
        } : null;
        stepSwarm(s, dt / 1e3, push);
        drawSwarm(ctx, s, colour, size);
        return spread(s) > 0.4 * r.scale || push !== null;
      },
      dispose() {
      }
    };
  }
  function warpPainter(r, canvas) {
    const w = createWarp(canvas, r.canvas);
    if (!w) return null;
    return {
      frame(now, _dt, m, k) {
        w.draw(m ?? { x: 0.5, y: 0.5 }, k, now / 1e3);
        return k > 0.01;
      },
      dispose: w.dispose
    };
  }
  function build(r, canvas, o, colour) {
    canvas.width = r.canvas.width;
    canvas.height = r.canvas.height;
    if (o.mode === "warp") return warpPainter(r, canvas);
    try {
      return o.mode === "ascii" ? asciiPainter(r, canvas, o, colour) : assemblePainter(r, canvas, o, colour);
    } catch {
      return null;
    }
  }
  function mountTextGl(el, env, o) {
    if (!textGlWanted(env) || !el.textContent?.trim()) return null;
    const colour = getComputedStyle(el).color;
    const r = rasterise(el, env);
    const canvas = el.ownerDocument.createElement("canvas");
    const painter = build(r, canvas, o, colour);
    if (!painter) return null;
    const restore = hideText(el, canvas);
    return run(el, canvas, painter, o.mode, restore);
  }
  function hideText(el, canvas) {
    const saved = {
      color: el.style.color,
      shadow: el.style.textShadow,
      position: el.style.position
    };
    if (getComputedStyle(el).position === "static") {
      el.style.position = "relative";
    }
    el.style.color = "transparent";
    el.style.textShadow = "none";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:absolute;inset:0;inline-size:100%;block-size:100%;pointer-events:none";
    el.append(canvas);
    return () => {
      canvas.remove();
      el.style.color = saved.color;
      el.style.textShadow = saved.shadow;
      el.style.position = saved.position;
    };
  }
  function run(el, canvas, painter, mode, restore) {
    let m = null, goal = 0, k = 0, slow = false, dead = false;
    const loop = frameLoop((now, dt) => {
      k = damp(k, goal, dt, 140);
      const again = painter.frame(now, dt, m, k);
      return again || goal > 0 || k > 0.01;
    }, makeBudget(6), () => {
      slow = true;
      stop();
    });
    const move = (e) => {
      const b = el.getBoundingClientRect();
      m = {
        x: (e.clientX - b.left) / b.width,
        y: (e.clientY - b.top) / b.height
      };
      goal = 1;
      loop.wake();
    };
    const leave = () => {
      goal = 0;
      loop.wake();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    function stop() {
      if (dead) return;
      dead = true;
      loop();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      painter.dispose();
      restore();
    }
    return { mode, canvas, slow: () => slow, dispose: stop };
  }
  return __toCommonJS(stdin_exports);
})();
