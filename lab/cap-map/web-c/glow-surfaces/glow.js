(() => {
  // packages/site-runtime/src/fx/glow-surfaces/contrast.ts
  var lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  var luminance = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  function contrast(a, b) {
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  var blend = (base, glow, alpha) => [
    base[0] + (glow[0] - base[0]) * alpha,
    base[1] + (glow[1] - base[1]) * alpha,
    base[2] + (glow[2] - base[2]) * alpha
  ];
  function safeAlpha(text, base, glow, want, min = 4.5) {
    const ok = (a) => contrast(text, blend(base, glow, a)) >= min;
    if (!ok(0)) return 0;
    if (ok(want)) return want;
    let lo = 0, hi = want;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (ok(mid)) lo = mid;
      else hi = mid;
    }
    return Math.round(lo * 1e3) / 1e3;
  }

  // packages/site-runtime/src/interact/math.ts
  var clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // packages/site-runtime/src/fx/glow-surfaces/spotlight.ts
  var STILL_SPOT = { x: 30, y: 20 };
  function spotlightPoint(p, box) {
    if (box.width <= 0 || box.height <= 0) return { ...STILL_SPOT };
    return {
      x: clamp((p.x - box.left) / box.width * 100, 0, 100),
      y: clamp((p.y - box.top) / box.height * 100, 0, 100)
    };
  }
  function spotlightVars(pt, on) {
    return {
      "--spot-x": `${pt.x.toFixed(1)}%`,
      "--spot-y": `${pt.y.toFixed(1)}%`,
      "--spot-on": on ? "1" : "0"
    };
  }
  var spotlightLive = (env2) => !env2.reducedMotion && !env2.coarsePointer;
  function write(el, v) {
    for (const k of Object.keys(v)) el.style.setProperty(k, v[k]);
  }
  var clearVars = (el, v) => {
    for (const k of Object.keys(v)) el.style.removeProperty(k);
  };
  function mountSpotlight(el, env2, radius = 220) {
    const still = spotlightVars(STILL_SPOT, true);
    el.style.setProperty("--spot-r", `${radius}px`);
    if (!spotlightLive(env2)) {
      write(el, still);
      return { live: false, dispose() {
        clearVars(el, still);
        el.style.removeProperty("--spot-r");
      } };
    }
    const idle = spotlightVars(STILL_SPOT, false);
    write(el, idle);
    const move = (e) => {
      if (e.pointerType === "touch") return;
      const pt = spotlightPoint(
        { x: e.clientX, y: e.clientY },
        el.getBoundingClientRect()
      );
      write(el, spotlightVars(pt, true));
    };
    const leave = () => write(el, { ...idle });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return { live: true, dispose() {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      clearVars(el, idle);
      el.style.removeProperty("--spot-r");
    } };
  }

  // packages/site-runtime/src/fx/glow-surfaces/border-beam.ts
  var STILL_ANGLE = 45;
  var beamLive = (env2) => !env2.reducedMotion;
  function beamCss(o) {
    const s = o.selector, sec = o.seconds ?? 6, w = o.width ?? 1.5;
    const c = o.colour ?? "var(--beam, #c9a45c)", tail = o.tail ?? 70;
    return [
      `@property --beam-angle{syntax:"<angle>";inherits:false;initial-value:${STILL_ANGLE}deg}`,
      `${s}{position:relative;--beam-angle:${STILL_ANGLE}deg}`,
      `${s}::after{content:"";position:absolute;inset:0;border-radius:inherit;padding:${w}px;pointer-events:none;background:conic-gradient(from var(--beam-angle),transparent ${100 - tail}%,${c} 100%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}`,
      `@media (prefers-reduced-motion:no-preference){${s}::after{animation:beam-turn ${sec}s linear infinite}}`,
      `@keyframes beam-turn{to{--beam-angle:${STILL_ANGLE + 360}deg}}`
    ].join("\n");
  }
  function mountBeam(el, env2) {
    const live = beamLive(env2);
    el.dataset.beam = live ? "live" : "still";
    if (!live) el.style.setProperty("--beam-angle", `${STILL_ANGLE}deg`);
    return { live, dispose() {
      delete el.dataset.beam;
      el.style.removeProperty("--beam-angle");
    } };
  }

  // packages/site-runtime/src/fx/glow-surfaces/glare.ts
  function entryEdge(p, box) {
    const dx = (p.x - box.left) / Math.max(1, box.width) - 0.5;
    const dy = (p.y - box.top) / Math.max(1, box.height) - 0.5;
    if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? "left" : "right";
    return dy < 0 ? "top" : "bottom";
  }
  var ANGLE = {
    top: 180,
    right: 270,
    bottom: 0,
    left: 90
  };
  var glareAngle = (e) => ANGLE[e];
  function glareVars(edge, on) {
    return {
      "--glare-angle": `${glareAngle(edge)}deg`,
      "--glare-from": on ? "130%" : "-30%",
      "--glare-on": on ? "1" : "0"
    };
  }
  var STILL_GLARE = {
    "--glare-angle": "135deg",
    "--glare-from": "10%",
    "--glare-on": "0.5"
  };
  function mountGlare(el, env2) {
    const names = Object.keys(STILL_GLARE);
    const clear = () => [...names, "transition"].forEach((k) => el.style.removeProperty(k));
    if (!spotlightLive(env2)) {
      for (const k of names) el.style.setProperty(
        k,
        STILL_GLARE[k]
      );
      return { live: false, dispose: clear };
    }
    const set = (v) => {
      for (const k of Object.keys(v)) el.style.setProperty(k, v[k]);
    };
    set({ ...glareVars("top", false) });
    const enter = (e) => {
      if (e.pointerType === "touch") return;
      const edge = entryEdge(
        { x: e.clientX, y: e.clientY },
        el.getBoundingClientRect()
      );
      el.style.setProperty("transition", "none");
      set({ ...glareVars(edge, false) });
      void el.offsetWidth;
      el.style.removeProperty("transition");
      set({ ...glareVars(edge, true) });
    };
    const leave = () => set({ "--glare-on": "0" });
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return { live: true, dispose() {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      clear();
    } };
  }

  // packages/site-runtime/src/fx/glow-surfaces/css.ts
  var rgb = (c, a) => `rgb(${c.map((v) => Math.round(v)).join(" ")} / ${a})`;
  function glowAlphas(t) {
    const want = t.want ?? 0.28;
    const spot = safeAlpha(t.text, t.base, t.glow, want);
    return { spot, glare: Math.min(spot, want * 0.8) };
  }
  function glowCss(selector, t) {
    const a = glowAlphas(t), s = selector;
    return [
      `${s}[data-glow="spotlight"]{position:relative;isolation:isolate;--spot-x:30%;--spot-y:20%;--spot-on:1;--spot-r:220px}`,
      `${s}[data-glow="spotlight"]::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1;opacity:var(--spot-on);transition:opacity 150ms ease-out;background:radial-gradient(var(--spot-r) circle at var(--spot-x) var(--spot-y),${rgb(t.glow, a.spot)},transparent 70%)}`,
      `${s}[data-glow="glare"]{position:relative;overflow:hidden;isolation:isolate;--glare-angle:135deg;--glare-from:10%;--glare-on:0.5}`,
      `${s}[data-glow="glare"]::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:-1;opacity:var(--glare-on);background:linear-gradient(var(--glare-angle),transparent calc(var(--glare-from) - 18%),${rgb(t.glow, a.glare)} var(--glare-from),transparent calc(var(--glare-from) + 18%))}`,
      `@property --glare-from{syntax:"<percentage>";inherits:true;initial-value:10%}`,
      `@media (prefers-reduced-motion:no-preference){${s}[data-glow="glare"]{transition:--glare-from 700ms ease-out}}`
    ].join("\n");
  }

  // lab/cap-map/web-c/glow-surfaces/entry.ts
  var light = new URLSearchParams(location.search).get("theme") === "light";
  var theme = light ? {
    text: [24, 28, 36],
    base: [238, 240, 244],
    glow: [150, 105, 20],
    want: 0.32
  } : {
    text: [232, 235, 240],
    base: [20, 23, 30],
    glow: [214, 170, 88],
    want: 0.3
  };
  var style = document.createElement("style");
  style.textContent = glowCss(".card", theme) + "\n" + beamCss({
    selector: ".card[data-beam]",
    seconds: 6,
    colour: light ? "#9a6a14" : "#e0b45c"
  });
  document.head.append(style);
  var mq = (q) => matchMedia(q).matches;
  var env = {
    reducedMotion: mq("(prefers-reduced-motion: reduce)"),
    coarsePointer: mq("(pointer: coarse)"),
    saveData: false,
    webgl: false,
    lowMemory: false,
    width: innerWidth,
    dpr: devicePixelRatio || 1
  };
  var mounted = [];
  document.querySelectorAll("[data-glow=spotlight]").forEach((el) => mounted.push(mountSpotlight(el, env)));
  document.querySelectorAll("[data-beam]").forEach((el) => mounted.push(mountBeam(el, env)));
  document.querySelectorAll("[data-glow=glare]").forEach((el) => mounted.push(mountGlare(el, env)));
  window.__glow = {
    live: mounted.map((m) => m.live),
    env
  };
})();
