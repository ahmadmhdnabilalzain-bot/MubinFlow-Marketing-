"use strict";
(() => {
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
    const mq = (q2) => win.matchMedia(q2).matches;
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

  // src/fx/paper-fx/events.ts
  function listen(el, h) {
    for (const [k, f] of Object.entries(h)) {
      el.addEventListener(k, f);
    }
    return () => {
      for (const [k, f] of Object.entries(h)) {
        el.removeEventListener(k, f);
      }
    };
  }
  var BUTTON_ATTRS = ["tabindex", "role", "aria-pressed", "aria-label"];
  function asButton(el, label) {
    const before = BUTTON_ATTRS.map((a) => [a, el.getAttribute(a)]);
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.setAttribute("aria-pressed", "false");
    if (label) el.setAttribute("aria-label", label);
    return () => {
      for (const [a, v] of before) {
        if (v === null) el.removeAttribute(a);
        else el.setAttribute(a, v);
      }
    };
  }
  function keyHandler(on, off) {
    return (e) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        on();
      } else if (e.key === "Escape" && off) off();
    };
  }
  var makeLayer = (css, name) => {
    const d = document.createElement("div");
    d.setAttribute("aria-hidden", "true");
    d.dataset[name] = "";
    d.style.cssText = css;
    return d;
  };
  function ensurePositioned(el) {
    if (getComputedStyle(el).position === "static") {
      el.style.position = "relative";
    }
  }
  var DRAG_PX = 4;
  function dragged(e, x0, y0) {
    return Math.hypot(e.clientX - x0, e.clientY - y0) > DRAG_PX;
  }

  // src/interact/math.ts
  var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function damp(cur, target, dt, halfLife) {
    return target + (cur - target) * Math.pow(0.5, dt / halfLife);
  }

  // src/fx/paper-fx/geometry.ts
  var r2 = (n) => Math.round(n * 100) / 100;
  var mirror = (pts, w, rtl) => rtl ? pts.map((p) => ({ x: w - p.x, y: p.y })) : pts;
  var polygon = (pts) => `polygon(${pts.map((p) => `${r2(p.x)}px ${r2(p.y)}px`).join(", ")})`;
  function rotatedBounds(s, deg) {
    const a = Math.abs(deg) * Math.PI / 180;
    const c = Math.abs(Math.cos(a)), n = Math.abs(Math.sin(a));
    return { w: s.w * c + s.h * n, h: s.w * n + s.h * c };
  }
  function placed(piece, pose) {
    const b = rotatedBounds({ w: piece.w, h: piece.h }, pose.deg);
    const cx = piece.left + piece.w / 2 + pose.dx;
    const cy = piece.top + piece.h / 2 + pose.dy;
    return { left: cx - b.w / 2, top: cy - b.h / 2, w: b.w, h: b.h };
  }
  var inRect = (a, box) => a.left >= box.left - 1e-6 && a.top >= box.top - 1e-6 && a.left + a.w <= box.left + box.w + 1e-6 && a.top + a.h <= box.top + box.h + 1e-6;
  function confine(piece, pose, box) {
    for (let k = 20; k >= 0; k--) {
      const s = k / 20;
      const p = {
        dx: pose.dx * s + 0,
        dy: pose.dy * s + 0,
        deg: pose.deg * s + 0
      };
      if (inRect(placed(piece, p), box)) return p;
    }
    return { dx: 0, dy: 0, deg: 0 };
  }
  function seeded(seed) {
    let s = seed >>> 0 || 1;
    return () => {
      s = s + 1831565813 >>> 0;
      let t = s;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var isRtl = (el) => getComputedStyle(el).direction === "rtl";

  // src/fx/paper-fx/flip.ts
  var otherFace = (f) => f === "front" ? "back" : "front";
  var flipAngle = (f, rtl) => f === "front" ? 0 : rtl ? -180 : 180;
  function flipTransform(f, rtl, reduced) {
    return reduced ? "none" : `rotateY(${flipAngle(f, rtl)}deg)`;
  }
  var FACE_CSS = "position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;";
  function mountFlip(el, env2, o = {}) {
    const rtl = o.dir ? o.dir === "rtl" : isRtl(el);
    const front = el.querySelector("[data-face=front]");
    const back = el.querySelector("[data-face=back]");
    if (!front || !back) throw new Error("flip: needs data-face front and back");
    const saved = [front, back].map((n) => ({
      n,
      css: n.style.cssText,
      hidden: n.getAttribute("aria-hidden"),
      inert: n.hasAttribute("inert")
    }));
    const perspective = el.style.perspective;
    const inner = buildInner(el, front, back, env2, rtl, o);
    const unbutton = asButton(el, o.label);
    let face = o.start ?? "front";
    const show = (f) => {
      face = f;
      inner.style.transform = flipTransform(f, rtl, env2.reducedMotion);
      for (const [node, name] of [[front, "front"], [back, "back"]]) {
        const open = name === f;
        node.toggleAttribute("inert", !open);
        node.setAttribute("aria-hidden", String(!open));
        if (env2.reducedMotion) node.style.display = open ? "" : "none";
      }
      el.dataset.face = f;
      el.setAttribute("aria-pressed", String(f === "back"));
    };
    const toggle = () => show(otherFace(face));
    const off = listen(el, {
      keydown: keyHandler(toggle, () => show("front")),
      click: toggle
    });
    show(face);
    return {
      face: () => face,
      set: show,
      toggle,
      dispose() {
        off();
        inner.replaceWith(front, back);
        for (const s of saved) {
          s.n.style.cssText = s.css;
          if (s.hidden === null) s.n.removeAttribute("aria-hidden");
          else s.n.setAttribute("aria-hidden", s.hidden);
          s.n.toggleAttribute("inert", s.inert);
        }
        el.style.perspective = perspective;
        unbutton();
        delete el.dataset.face;
      }
    };
  }
  function buildInner(el, front, back, env2, rtl, o) {
    const inner = document.createElement("div");
    inner.dataset.flipInner = "";
    inner.style.cssText = "position:relative;width:100%;height:100%;transform-style:preserve-3d;";
    inner.style.transition = env2.reducedMotion ? "none" : `transform ${o.ms ?? 600}ms cubic-bezier(.2,.8,.2,1)`;
    inner.append(front, back);
    el.appendChild(inner);
    el.style.perspective = `${o.perspective ?? 1e3}px`;
    front.style.cssText += FACE_CSS;
    back.style.cssText += FACE_CSS + (env2.reducedMotion ? "" : `transform:rotateY(${rtl ? -180 : 180}deg);`);
    return inner;
  }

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

  // src/fx/paper-fx/flap.ts
  var DEFAULT_FLAP = "#e4e7eb";
  var HEX = /^#[0-9a-fA-F]{6}$/;
  function hslOf(hex) {
    const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const [r, g, b] = n;
    const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo;
    const l = (hi + lo) / 2;
    if (d === 0) return { h: 0, s: 0, l };
    const s = d / (1 - Math.abs(2 * l - 1));
    const h = hi === r ? ((g - b) / d + (g < b ? 6 : 0)) * 60 : hi === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
    return { h, s, l };
  }
  function isBeige(hex) {
    if (!HEX.test(hex)) return false;
    const { h, s, l } = hslOf(hex);
    return h >= 25 && h <= 60 && s >= 0.08 && s <= 0.6 && l >= 0.55 && l <= 0.97;
  }
  var flapColour = (c) => c && HEX.test(c) && !isBeige(c) ? c : DEFAULT_FLAP;
  var flapCss = (colour) => `position:absolute;inset:0;background:linear-gradient(105deg,rgba(255,255,255,.25),rgba(255,255,255,0) 60%,rgba(0,0,0,.1)),${colour};filter:drop-shadow(0 2px 3px rgba(0,0,0,.25));`;

  // src/fx/paper-fx/peel.ts
  var PEEL_MAX = 180;
  var SNAP_BELOW = 2;
  var foldOf = (dist, s) => clamp(dist, 0, s.w / 2);
  var peelAngle = (fold, s) => s.w > 0 ? PEEL_MAX * clamp(fold / (s.w / 2), 0, 1) : 0;
  function distFromStart(x, left, w, rtl) {
    return rtl ? left + w - x : x - left;
  }
  function restFold(fold, s) {
    return peelAngle(fold, s) < SNAP_BELOW ? 0 : foldOf(fold, s);
  }
  function peelShapes(fold, s, rtl) {
    const f = foldOf(fold, s);
    const angle = peelAngle(f, s);
    const fw = f * Math.sin(angle * Math.PI / 360);
    const tilt = Math.min(fw * 0.08, s.h / 4);
    const base = [
      { x: f, y: 0 },
      { x: s.w, y: 0 },
      { x: s.w, y: s.h },
      { x: f, y: s.h }
    ];
    const flap = [
      { x: f, y: 0 },
      { x: f + fw, y: tilt },
      { x: f + fw, y: s.h - tilt },
      { x: f, y: s.h }
    ];
    return {
      base: mirror(base, s.w, rtl),
      flap: mirror(flap, s.w, rtl),
      angle
    };
  }
  function mountPeel(el, env2, o = {}) {
    const rtl = o.dir ? o.dir === "rtl" : isRtl(el);
    const size = () => ({ w: el.offsetWidth, h: el.offsetHeight });
    const flap = makeLayer(flapCss(flapColour(o.flap)), "peelFlap");
    ensurePositioned(el);
    el.appendChild(flap);
    const unbutton = asButton(el);
    let fold = 0, goal = 0;
    const draw = () => {
      const sh = peelShapes(fold, size(), rtl);
      el.style.clipPath = polygon(sh.base);
      flap.style.clipPath = polygon(sh.flap);
      el.dataset.peelAngle = sh.angle.toFixed(1);
      el.setAttribute("aria-pressed", String(sh.angle > 90));
    };
    const loop = frameLoop((_, dt) => {
      fold = damp(fold, goal, dt, 70);
      if (Math.abs(fold - goal) < 0.3) fold = goal;
      draw();
      return fold !== goal;
    }, makeBudget(3), () => {
      fold = goal;
      draw();
    });
    const go = (f, now) => {
      goal = foldOf(f, size());
      if (now || env2.reducedMotion) {
        fold = goal;
        draw();
      } else loop.wake();
    };
    const toggle = () => go(goal > 0 ? 0 : size().w / 2, false);
    const off = listen(el, {
      ...dragHandlers(
        el,
        env2,
        o.grab ?? 0.4,
        rtl,
        size,
        go,
        () => restFold(fold, size())
      ),
      keydown: keyHandler(toggle, () => go(0, false)),
      click: () => {
        if (env2.reducedMotion) toggle();
      }
    });
    draw();
    return {
      fold: () => fold,
      angle: () => peelShapes(fold, size(), rtl).angle,
      set: (f) => go(f, true),
      toggle,
      dispose() {
        loop();
        off();
        flap.remove();
        el.style.clipPath = "";
        unbutton();
        delete el.dataset.peelAngle;
      }
    };
  }
  function dragHandlers(el, env2, grab, rtl, size, go, rest) {
    let id = -1, x0 = 0, y0 = 0, held = false;
    const dist = (e) => {
      const b = el.getBoundingClientRect();
      return distFromStart(e.clientX, b.left, b.width, rtl);
    };
    const up = (e) => {
      if (id !== e.pointerId) return;
      id = -1;
      if (held) go(rest(), true);
      held = false;
      if (el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
    };
    return {
      pointerdown(e) {
        if (env2.reducedMotion || dist(e) > size().w * grab) return;
        id = e.pointerId;
        x0 = e.clientX;
        y0 = e.clientY;
      },
      pointermove(e) {
        if (id !== e.pointerId) return;
        if (!held && dragged(e, x0, y0)) {
          held = true;
          el.setPointerCapture(id);
        }
        if (held) go(dist(e), true);
      },
      pointerup: up,
      pointercancel: up
    };
  }

  // src/fx/paper-fx/tear.ts
  var TEAR_FINISH = 0.5;
  var STEPS = 24;
  function tearEdge(steps, amp, seed) {
    const rnd = seeded(seed);
    return Array.from({ length: steps + 1 }, (_, i) => i === 0 ? 0 : (rnd() * 2 - 1) * amp);
  }
  var tearProgress = (dy, h) => h > 0 ? clamp(dy / h, 0, 1) : 0;
  var tearRest = (p) => p >= TEAR_FINISH ? 1 : 0;
  function tearShapes(s, perf, p, edge, rtl) {
    const yEnd = clamp(p, 0, 1) * s.h;
    const line = [];
    for (let i = 0; i < edge.length; i++) {
      const y = i * s.h / (edge.length - 1);
      if (y > yEnd) break;
      line.push({ x: perf + edge[i], y });
    }
    line.push({ x: perf, y: yEnd });
    const stub = [
      { x: 0, y: 0 },
      ...line,
      { x: perf, y: s.h },
      { x: 0, y: s.h }
    ];
    const body = [
      ...line,
      { x: perf, y: s.h },
      { x: s.w, y: s.h },
      { x: s.w, y: 0 },
      { x: perf + (edge[0] ?? 0), y: 0 }
    ];
    return { stub: mirror(stub, s.w, rtl), body: mirror(body, s.w, rtl) };
  }
  function stubWish(p, s, rtl) {
    const dir = rtl ? 1 : -1;
    return {
      dx: dir * s.w * 0.18 * p,
      dy: s.h * 0.35 * p,
      deg: dir * 14 * p
    };
  }
  function stubPose(p, perf, s, rtl, container, origin) {
    const left = rtl ? origin.left + s.w - perf : origin.left;
    const piece = { left, top: origin.top, w: perf, h: s.h };
    return confine(piece, stubWish(p, s, rtl), container);
  }
  var STUB_CSS = "position:absolute;transform-origin:0 100%;margin:0;";
  function mountTear(el, env2, o = {}) {
    const rtl = o.dir ? o.dir === "rtl" : isRtl(el);
    const size = () => ({ w: el.offsetWidth, h: el.offsetHeight });
    const perfAt = () => size().w * (o.perforation ?? 0.25);
    const edge = tearEdge(STEPS, 3, o.seed ?? 7);
    const layer = makeLayer(STUB_CSS, "tearStub");
    layer.appendChild(cloneStub(el));
    const host = el.parentElement;
    if (!host) throw new Error("tear: the ticket needs a parent element");
    ensurePositioned(host);
    host.insertBefore(layer, el.nextSibling);
    const unbutton = asButton(el);
    let p = 0, goal = 0;
    const draw = () => {
      const s = size(), sh = tearShapes(s, perfAt(), p, edge, rtl);
      el.style.clipPath = polygon(sh.body);
      Object.assign(layer.style, {
        left: `${el.offsetLeft}px`,
        top: `${el.offsetTop}px`,
        width: `${s.w}px`,
        height: `${s.h}px`
      });
      layer.style.clipPath = polygon(sh.stub);
      const pose = poseNow(el, o.container, p, perfAt(), s, rtl);
      layer.style.transform = `translate(${pose.dx}px, ${pose.dy}px) rotate(${pose.deg}deg)`;
      el.dataset.tear = p.toFixed(2);
      el.setAttribute("aria-pressed", String(p >= 1));
    };
    const loop = frameLoop((_, dt) => {
      p = damp(p, goal, dt, 90);
      if (Math.abs(p - goal) < 5e-3) p = goal;
      draw();
      return p !== goal;
    }, makeBudget(3), () => {
      p = goal;
      draw();
    });
    const go = (q2, now) => {
      goal = clamp(q2, 0, 1);
      if (now || env2.reducedMotion) {
        p = goal;
        draw();
      } else loop.wake();
    };
    const toggle = () => go(goal >= 1 ? 0 : 1, false);
    const drag = dragDown(el, env2, size, () => p, go);
    const off = listen(el, {
      ...drag,
      keydown: keyHandler(toggle, () => go(0, false)),
      click: () => {
        if (env2.reducedMotion) toggle();
      }
    });
    const offStub = listen(layer, {
      ...drag,
      click: () => {
        if (env2.reducedMotion) toggle();
      }
    });
    draw();
    return {
      progress: () => p,
      set: (q2) => go(q2, true),
      toggle,
      dispose() {
        loop();
        off();
        offStub();
        layer.remove();
        el.style.clipPath = "";
        unbutton();
        delete el.dataset.tear;
      }
    };
  }
  function dragDown(el, env2, size, now, go) {
    let id = -1, x0 = 0, y0 = 0, held = false;
    const up = (e) => {
      if (id !== e.pointerId) return;
      id = -1;
      held = false;
      go(tearRest(now()), false);
      if (el.hasPointerCapture(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
    };
    return {
      pointerdown(e) {
        if (env2.reducedMotion) return;
        id = e.pointerId;
        x0 = e.clientX;
        y0 = e.clientY;
      },
      pointermove(e) {
        if (id !== e.pointerId) return;
        if (!held && dragged(e, x0, y0)) {
          held = true;
          el.setPointerCapture(id);
        }
        if (held) go(tearProgress(e.clientY - y0, size().h), true);
      },
      pointerup: up,
      pointercancel: up
    };
  }
  function cloneStub(el) {
    const stub = el.cloneNode(true);
    stub.removeAttribute("id");
    stub.removeAttribute("tabindex");
    stub.style.margin = "0";
    stub.removeAttribute("role");
    stub.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    return stub;
  }
  function poseNow(el, container, p, perf, s, rtl) {
    const c = (container ?? el.parentElement ?? el).getBoundingClientRect();
    const b = el.getBoundingClientRect();
    return stubPose(
      p,
      perf,
      s,
      rtl,
      { left: c.left, top: c.top, w: c.width, h: c.height },
      { left: b.left, top: b.top }
    );
  }

  // src/fx/paper-fx/lab-entry.ts
  var env = detectEnv();
  var q = (id) => document.getElementById(id);
  var pair = (mount, kind) => ({ en: mount(q(`${kind}-en`)), ar: mount(q(`${kind}-ar`)) });
  window.__pfx = {
    env,
    peel: pair((el) => mountPeel(el, env), "peel"),
    tear: pair(
      (el) => mountTear(el, env, { container: el.parentElement }),
      "tear"
    ),
    flip: pair((el) => mountFlip(
      el,
      env,
      el.dataset.label ? { label: el.dataset.label } : {}
    ), "flip")
  };
})();
