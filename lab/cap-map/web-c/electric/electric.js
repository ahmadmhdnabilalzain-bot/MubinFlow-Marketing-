// packages/site-runtime/src/capabilities.ts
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

// packages/site-runtime/src/scenes/math.ts
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// packages/site-runtime/src/fx/electric/bolt.ts
var DEFAULTS = { depth: 6, jitter: 0.32, fork: 0.12, maxForks: 7 };
function trunk(a, b, depth, jit, r) {
  let pts = [a, b];
  for (let d = 0; d < depth; d++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i];
      const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy);
      const k = (r() * 2 - 1) * jit * len / (len || 1);
      next.push(
        { x: (p.x + q.x) / 2 - dy * k, y: (p.y + q.y) / 2 + dx * k },
        q
      );
    }
    pts = next;
  }
  return pts;
}
function chain(pts, w) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    out.push({ a: pts[i - 1], b: pts[i], w });
  }
  return out;
}
function branch(from, aim, level, o, r) {
  const ang = Math.atan2(aim.y - from.y, aim.x - from.x) + (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.45);
  const len = Math.hypot(aim.x - from.x, aim.y - from.y) * (0.15 + r() * 0.25);
  const end = {
    x: from.x + Math.cos(ang) * len,
    y: from.y + Math.sin(ang) * len
  };
  return chain(
    trunk(from, end, Math.max(2, o.depth - 2 - level), o.jitter, r),
    Math.max(0.15, 0.55 / (level + 1))
  );
}
function makeBolt(seed, from, to, opts = {}) {
  if (from.x === to.x && from.y === to.y) return [];
  const o = { ...DEFAULTS, ...opts }, r = rng(seed);
  const pts = trunk(from, to, o.depth, o.jitter, r);
  const segs = chain(pts, 1);
  let forks = 0;
  for (let i = 4; i < pts.length - 4 && forks < o.maxForks; i++) {
    if (r() >= o.fork) continue;
    forks++;
    segs.push(...branch(pts[i], to, 0, o, r));
  }
  return segs;
}

// packages/site-runtime/src/fx/electric/outline.ts
function resample(poly, step) {
  const n = poly.length;
  if (n < 2) return [];
  const lens = poly.map((p, i) => {
    const q = poly[(i + 1) % n];
    return Math.hypot(q.x - p.x, q.y - p.y);
  });
  const total = lens.reduce((s, v) => s + v, 0);
  const count = Math.max(8, Math.round(total / step));
  const out = [];
  let edge = 0, edgeStart = 0;
  for (let k = 0; k < count; k++) {
    const s = k / count * total;
    while (edge < n - 1 && s >= edgeStart + lens[edge]) {
      edgeStart += lens[edge];
      edge++;
    }
    const p = poly[edge], q = poly[(edge + 1) % n];
    const f = lens[edge] ? (s - edgeStart) / lens[edge] : 0;
    out.push({ x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f });
  }
  return out;
}
function ripple(u, t, ph, travel) {
  const run = travel ? 1 : 0;
  const k = [5, 11, 23], v = [0.35, -0.5, 0.8], w = [0.5, 0.3, 0.2];
  let s = 0;
  for (let i = 0; i < 3; i++) {
    const pos = u * k[i] - run * t * v[i];
    const flick = travel ? 0 : t * 3 * v[i];
    s += w[i] * Math.sin(2 * Math.PI * pos + ph[i] + flick);
  }
  return s;
}
function outlinePoints(poly, seed, t, amp, step = 6, travel = false) {
  const r = rng(seed), ph = [r() * 6.28, r() * 6.28, r() * 6.28];
  const pts = resample(poly, step), n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const tx = b.x - a.x, ty = b.y - a.y, len = Math.hypot(tx, ty) || 1;
    const d = amp * ripple(i / n, t, ph, travel);
    return { x: p.x - ty / len * d, y: p.y + tx / len * d };
  });
}

// packages/site-runtime/src/fx/electric/border.ts
function roundedRect(w, h, radius) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const corner = (cx, cy, a0) => Array.from({ length: 7 }, (_, i) => {
    const a = a0 + i / 6 * (Math.PI / 2);
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  });
  return [
    ...corner(w - r, r, -Math.PI / 2),
    ...corner(w - r, h - r, 0),
    ...corner(r, h - r, Math.PI / 2),
    ...corner(r, r, Math.PI)
  ];
}
function borderPoints(w, h, radius, seed, t, amp, step = 6) {
  return outlinePoints(roundedRect(w, h, radius), seed, t, amp, step, true);
}

// packages/site-runtime/src/fx/electric/draw.ts
var PASSES = [
  { k: 5, a: 0.22, blur: 18, hot: false },
  { k: 2, a: 0.6, blur: 6, hot: false },
  { k: 1, a: 1, blur: 0, hot: true }
];
function pass(ctx, look2, p) {
  ctx.strokeStyle = p.hot ? look2.core : look2.colour;
  ctx.shadowColor = look2.colour;
  ctx.shadowBlur = p.blur;
  ctx.globalAlpha = look2.alpha * p.a;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}
function drawSegs(ctx, segs, look2) {
  ctx.save();
  for (const p of PASSES) {
    pass(ctx, look2, p);
    for (const s of segs) {
      ctx.lineWidth = Math.max(0.5, look2.width * s.w * p.k);
      ctx.beginPath();
      ctx.moveTo(s.a.x, s.a.y);
      ctx.lineTo(s.b.x, s.b.y);
      ctx.stroke();
    }
  }
  ctx.restore();
}
function drawLoop(ctx, pts, look2, dx = 0, dy = 0) {
  ctx.save();
  for (const p of PASSES) {
    pass(ctx, look2, p);
    ctx.lineWidth = Math.max(0.5, look2.width * p.k);
    ctx.beginPath();
    pts.forEach((q, i) => i ? ctx.lineTo(q.x + dx, q.y + dy) : ctx.moveTo(q.x + dx, q.y + dy));
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

// packages/site-runtime/src/fx/electric/flash.ts
var SAFE_PER_SECOND = 2;
var WINDOW_MS = 1100;
var FlashGovernor = class {
  max;
  at = [];
  constructor(max = SAFE_PER_SECOND) {
    this.max = Math.max(1, Math.min(max, SAFE_PER_SECOND));
  }
  allow(now) {
    this.at = this.at.filter((t) => t > now - WINDOW_MS);
    if (this.at.length >= this.max) return false;
    this.at.push(now);
    return true;
  }
};

// packages/site-runtime/src/fx/electric/index.ts
function electricTier(env2) {
  return env2.reducedMotion || env2.saveData ? "still" : "live";
}
var browserDeps = () => ({
  now: () => performance.now(),
  raf: (f) => requestAnimationFrame(f),
  caf: (i) => cancelAnimationFrame(i)
});
function look(o, alpha) {
  return {
    colour: o.colour ?? "#6fc8ff",
    core: o.core ?? "#ffffff",
    width: o.width ?? 1.4,
    alpha
  };
}
function ellipse(s, pad) {
  return Array.from({ length: 48 }, (_, i) => {
    const a = i / 48 * Math.PI * 2;
    return {
      x: s.width / 2 + Math.cos(a) * (s.width / 2 - pad),
      y: s.height / 2 + Math.sin(a) * (s.height / 2 - pad)
    };
  });
}
function paintLoop(ctx, s, o, t) {
  const amp = o.amp ?? 3, pad = amp + 3, seed = o.seed ?? 1;
  ctx.clearRect(0, 0, s.width, s.height);
  const pts = o.kind === "border" ? borderPoints(
    s.width - 2 * pad,
    s.height - 2 * pad,
    o.radius ?? 16,
    seed,
    t,
    amp
  ) : outlinePoints(o.shape ?? ellipse(s, pad), seed, t, amp);
  const off = o.kind === "border" ? pad : 0;
  drawLoop(ctx, pts, look(o, 1), off, off);
}
function ends(s, o) {
  const f = o.from ?? { x: 0.5, y: 0 }, g = o.to ?? { x: 0.54, y: 1 };
  return [
    { x: f.x * s.width, y: f.y * s.height },
    { x: g.x * s.width, y: g.y * s.height }
  ];
}
var Runner = class {
  constructor(ctx, size, o, tier, deps) {
    this.ctx = ctx;
    this.size = size;
    this.o = o;
    this.tier = tier;
    this.deps = deps;
    this.seed = o.seed ?? 1;
    this.r = rng(this.seed ^ 40503);
    [this.from, this.to] = ends(size, o);
    this.t0 = deps.now();
    this.next = this.t0 + 400;
    this.running = tier === "live";
    if (tier === "still") this.still();
    else this.id = deps.raf(this.loop);
  }
  ctx;
  size;
  o;
  tier;
  deps;
  frames = 0;
  strikes = 0;
  running;
  strikeLog = [];
  paused = false;
  segs = [];
  born = -1e9;
  id = 0;
  gov = new FlashGovernor();
  r;
  from;
  to;
  next;
  t0;
  seed;
  strike() {
    if (!this.running || this.paused || this.o.kind !== "bolt") {
      return false;
    }
    const now = this.deps.now();
    if (!this.gov.allow(now)) return false;
    this.segs = makeBolt(this.seed + this.strikes * 7919, this.from, this.to);
    this.born = now;
    this.strikes++;
    this.strikeLog.push(now);
    return true;
  }
  stop() {
    this.running = false;
    this.deps.caf(this.id);
  }
  pause() {
    if (!this.running || this.paused) return;
    this.paused = true;
    this.deps.caf(this.id);
  }
  resume() {
    if (!this.running || !this.paused) return;
    this.paused = false;
    this.id = this.deps.raf(this.loop);
  }
  still() {
    this.frames = 1;
    if (this.o.kind !== "bolt") {
      return paintLoop(this.ctx, this.size, this.o, 0);
    }
    this.segs = makeBolt(this.seed, this.from, this.to);
    this.strikes = 1;
    this.ctx.clearRect(0, 0, this.size.width, this.size.height);
    drawSegs(this.ctx, this.segs, look(this.o, 1));
  }
  bolt(now) {
    const [lo, hi] = this.o.gapMs ?? [1400, 3200];
    if (now >= this.next) {
      this.strike();
      this.next = now + lo + this.r() * (hi - lo);
    }
    this.ctx.clearRect(0, 0, this.size.width, this.size.height);
    const a = Math.exp(-(now - this.born) / ((this.o.decayMs ?? 450) / 3));
    if (a > 0.03) drawSegs(this.ctx, this.segs, look(this.o, a));
  }
  loop = (now) => {
    if (!this.running || this.paused) return;
    this.frames++;
    if (this.o.kind === "bolt") this.bolt(now);
    else paintLoop(this.ctx, this.size, this.o, (now - this.t0) / 1e3);
    this.id = this.deps.raf(this.loop);
  };
};
function createElectric(ctx, size, opts, env2, deps = browserDeps()) {
  return new Runner(ctx, size, opts, electricTier(env2), deps);
}
function mountElectric(canvas, opts, env2 = detectEnv()) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth || canvas.width;
  const height = canvas.clientHeight || canvas.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const e = createElectric(ctx, { width, height }, opts, env2);
  if (e.tier === "still" || typeof IntersectionObserver === "undefined") {
    return e;
  }
  const io = new IntersectionObserver((es) => {
    if (es.some((x) => x.isIntersecting)) e.resume();
    else e.pause();
  });
  io.observe(canvas);
  const stop = e.stop.bind(e);
  e.stop = () => {
    io.disconnect();
    stop();
  };
  return e;
}

// lab/cap-map/web-c/electric/entry.ts
var $ = (id) => document.getElementById(id);
var env = detectEnv();
var bolt = mountElectric(
  $("bolt"),
  {
    kind: "bolt",
    seed: 2026,
    from: { x: 0.62, y: 0 },
    to: { x: 0.5, y: 0.96 },
    width: 1.6
  },
  env
);
var border = mountElectric(
  $("border"),
  { kind: "border", seed: 11, amp: 3, radius: 22 },
  env
);
var outline = mountElectric(
  $("outline"),
  { kind: "outline", seed: 5, amp: 2.5, colour: "#ffb347" },
  env
);
window.__el = { bolt, border, outline, env };
