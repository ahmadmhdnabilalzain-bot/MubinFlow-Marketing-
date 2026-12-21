(() => {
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

  // packages/site-runtime/src/fx/cursor-image/pool.ts
  function makePool(cap, make) {
    const n = Math.max(1, Math.floor(cap));
    const slots2 = [];
    let next = 0;
    return {
      cap: n,
      take() {
        if (slots2.length < n) {
          const s2 = make();
          slots2.push(s2);
          return s2;
        }
        const s = slots2[next % n];
        next++;
        return s;
      },
      made: () => slots2.length,
      all: () => slots2
    };
  }

  // packages/site-runtime/src/fx/cursor-image/client-images.ts
  var MAX_TRAIL_IMAGES = 12;
  var STOCK_HOSTS = [
    "unsplash.com",
    "pexels.com",
    "pixabay.com",
    "shutterstock.com",
    "gettyimages.com",
    "istockphoto.com",
    "adobestock.com",
    "stock.adobe.com",
    "depositphotos.com",
    "freepik.com",
    "picsum.photos",
    "placeholder.com",
    "placehold.co",
    "lorempixel.com",
    "placekitten.com"
  ];
  function checkClientImages(urls) {
    if (urls.length === 0) {
      return { ok: false, why: "no pictures: the client's own are required" };
    }
    if (urls.length > MAX_TRAIL_IMAGES) {
      return { ok: false, why: `at most ${MAX_TRAIL_IMAGES} pictures` };
    }
    for (const u of urls) {
      if (typeof u !== "string" || u.trim() === "") {
        return { ok: false, why: "an empty picture address" };
      }
      const host = hostOf(u);
      if (host && STOCK_HOSTS.some((s) => host === s || host.endsWith(`.${s}`))) {
        return { ok: false, why: `${host} is a stock library, not the client's` };
      }
    }
    return { ok: true, urls: urls.map((u) => u.trim()) };
  }
  function hostOf(u) {
    try {
      return new URL(u, "https://client.invalid/").hostname.toLowerCase();
    } catch {
      return null;
    }
  }

  // packages/site-runtime/src/fx/cursor-image/image-trail.ts
  function trailMode(env2, pointerType = "mouse") {
    if (env2.reducedMotion) return "off";
    return env2.coarsePointer || pointerType === "touch" ? "tap" : "path";
  }
  function makeTrail(count, o = {}) {
    const gap = o.gap ?? 90, fan = o.tapCount ?? 4;
    let last = null, n = 0;
    const spawn = (x, y) => {
      const index = n % count;
      n++;
      return { x, y, index, tilt: n * 37 % 17 - 8 };
    };
    return {
      move(x, y) {
        if (!last) {
          last = { x, y };
          return null;
        }
        if (Math.hypot(x - last.x, y - last.y) < gap) return null;
        last = { x, y };
        return spawn(x, y);
      },
      tap(x, y) {
        const out = [];
        for (let i = 0; i < fan; i++) {
          const a = i / fan * Math.PI * 2 + n;
          out.push(spawn(x + Math.cos(a) * 28 * i, y + Math.sin(a) * 28 * i));
        }
        return out;
      },
      reset() {
        last = null;
      }
    };
  }
  function mountImageTrail(host, urls, env2, o = {}) {
    const ok = checkClientImages(urls);
    if (!ok.ok) throw new Error(ok.why);
    const mode = trailMode(env2);
    if (mode === "off") return null;
    const size = o.size ?? 150, life = o.life ?? 900;
    const trail2 = makeTrail(ok.urls.length, o);
    const pool = slots(host, o.cap ?? 12, size);
    const place = (s) => {
      const el = pool.take(), r = host.getBoundingClientRect();
      el.src = ok.urls[s.index];
      el.getAnimations().forEach((a) => a.cancel());
      el.style.left = `${s.x - r.left - size / 2}px`;
      el.style.top = `${s.y - r.top - size / 2}px`;
      el.animate([
        { opacity: 0, transform: `rotate(${s.tilt}deg) scale(0.6)` },
        { opacity: 1, transform: `rotate(${s.tilt}deg) scale(1)`, offset: 0.2 },
        { opacity: 0, transform: `rotate(${s.tilt}deg) scale(0.9)` }
      ], { duration: life, easing: "ease-out", fill: "both" });
    };
    const move = (e) => {
      if (trailMode(env2, e.pointerType) !== "path") return;
      const s = trail2.move(e.clientX, e.clientY);
      if (s) place(s);
    };
    const down = (e) => {
      if (trailMode(env2, e.pointerType) === "tap") {
        trail2.tap(e.clientX, e.clientY).forEach(place);
      }
    };
    const leave = () => trail2.reset();
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerleave", leave);
    return {
      mode,
      made: () => pool.made(),
      dispose() {
        host.removeEventListener("pointermove", move);
        host.removeEventListener("pointerdown", down);
        host.removeEventListener("pointerleave", leave);
        pool.all().forEach((el) => el.remove());
      }
    };
  }
  function slots(host, cap, size) {
    return makePool(cap, () => {
      const el = host.ownerDocument.createElement("img");
      el.alt = "";
      el.decoding = "async";
      el.setAttribute("aria-hidden", "true");
      Object.assign(el.style, {
        position: "absolute",
        width: `${size}px`,
        height: `${size}px`,
        objectFit: "cover",
        pointerEvents: "none",
        opacity: "0",
        borderRadius: "6px",
        willChange: "transform, opacity"
      });
      host.appendChild(el);
      return el;
    });
  }

  // packages/site-runtime/src/web-b/post/dither.ts
  function bayer(size) {
    if (size < 2 || (size & size - 1) !== 0) throw new Error("bayer: 2^n");
    let m = [[0, 2], [3, 1]];
    while (m.length < size) {
      const n = m.length, next = [];
      for (let y = 0; y < n * 2; y++) next.push(new Array(n * 2).fill(0));
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const v = m[y][x] * 4;
        next[y][x] = v;
        next[y][x + n] = v + 2;
        next[y + n][x] = v + 3;
        next[y + n][x + n] = v + 1;
      }
      m = next;
    }
    const n2 = size * size, data = new Float32Array(n2);
    m.forEach((row, y) => row.forEach((v, x) => {
      data[y * size + x] = (v + 0.5) / n2;
    }));
    return { size, data };
  }

  // packages/site-runtime/src/fx/cursor-image/veil.ts
  var luma = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  function renderVeil(src, o) {
    const cell = Math.max(2, Math.round(o.cell ?? 6));
    const ink = o.ink ?? [17, 17, 20], paper = o.paper ?? [244, 239, 230];
    const out = new Uint8ClampedArray(src.data.length);
    const lit = o.mode === "halftone" ? halftone(src, cell) : ditherBits(src, cell);
    for (let i = 0; i < lit.length; i++) {
      const c = lit[i] ? paper : ink;
      out[i * 4] = c[0];
      out[i * 4 + 1] = c[1];
      out[i * 4 + 2] = c[2];
      out[i * 4 + 3] = 255;
    }
    return { data: out, width: src.width, height: src.height };
  }
  function ditherBits(src, cell) {
    const { width: w2, height: h, data } = src, t = bayer(8);
    const bits = new Uint8Array(w2 * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w2; x++) {
      const i = (y * w2 + x) * 4;
      const v = luma(data[i], data[i + 1], data[i + 2]);
      const th = t.data[Math.floor(y / cell) % 8 * 8 + Math.floor(x / cell) % 8];
      bits[y * w2 + x] = v > th ? 1 : 0;
    }
    return bits;
  }
  function halftone(src, cell) {
    const { width: w2, height: h, data } = src, bits = new Uint8Array(w2 * h);
    const cos = Math.SQRT1_2, sin = Math.SQRT1_2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w2; x++) {
      const u = (x * cos + y * sin) / cell, v = (-x * sin + y * cos) / cell;
      const du = u - Math.round(u), dv = v - Math.round(v);
      const dist = Math.hypot(du, dv);
      const i = (y * w2 + x) * 4;
      const tone = luma(data[i], data[i + 1], data[i + 2]);
      const radius = Math.sqrt(1 - tone) * 0.7071;
      bits[y * w2 + x] = dist < radius ? 0 : 1;
    }
    return bits;
  }

  // packages/site-runtime/src/fx/cursor-image/burn-mask.ts
  function makeBurnMask(width, height, step = 4) {
    const cols = Math.max(1, Math.ceil(width / step));
    const rows = Math.max(1, Math.ceil(height / step));
    const cells = new Float32Array(cols * rows);
    const burn2 = (x, y, radius) => {
      const cx = x / step, cy = y / step, r = Math.max(0.5, radius / step);
      const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(
        cols - 1,
        Math.ceil(cx + r)
      );
      const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(
        rows - 1,
        Math.ceil(cy + r)
      );
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
        const d = Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / r;
        if (d >= 1) continue;
        const k = 1 - d * d * (3 - 2 * d);
        const idx = j * cols + i;
        cells[idx] = Math.max(cells[idx], k);
      }
    };
    const at = (x, y) => {
      const gx = Math.min(cols - 1, Math.max(0, x / step - 0.5));
      const gy = Math.min(rows - 1, Math.max(0, y / step - 0.5));
      const i = Math.floor(gx), j = Math.floor(gy);
      const i2 = Math.min(cols - 1, i + 1), j2 = Math.min(rows - 1, j + 1);
      const fx = gx - i, fy = gy - j;
      const a = cells[j * cols + i] * (1 - fx) + cells[j * cols + i2] * fx;
      const b = cells[j2 * cols + i] * (1 - fx) + cells[j2 * cols + i2] * fx;
      return a * (1 - fy) + b * fy;
    };
    return {
      cols,
      rows,
      cells,
      burn: burn2,
      at,
      burnLine(x0, y0, x1, y1, radius) {
        const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.max(1, radius / 2)));
        for (let k = 0; k <= n; k++) {
          burn2(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, radius);
        }
      },
      clear() {
        cells.fill(0);
      },
      coverage() {
        let s = 0;
        for (let i = 0; i < cells.length; i++) s += cells[i];
        return s / cells.length;
      }
    };
  }
  function blendBurn(out, colour, veil, mask, width, height, box) {
    const b = box ?? { x0: 0, y0: 0, x1: width - 1, y1: height - 1 };
    for (let y = Math.max(0, b.y0); y <= Math.min(height - 1, b.y1); y++) {
      for (let x = Math.max(0, b.x0); x <= Math.min(width - 1, b.x1); x++) {
        const i = (y * width + x) * 4, m = mask.at(x, y);
        for (let c = 0; c < 3; c++) {
          out[i + c] = veil[i + c] + (colour[i + c] - veil[i + c]) * m;
        }
        out[i + 3] = 255;
      }
    }
  }

  // packages/site-runtime/src/interact/budget.ts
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

  // packages/site-runtime/src/fx/cursor-image/burn-through.ts
  var burnWanted = (env2) => !env2.reducedMotion;
  async function mountBurnThrough(host, src, env2, o = {}) {
    const ok = checkClientImages([src]);
    if (!ok.ok) throw new Error(ok.why);
    const img = await load(host.ownerDocument, ok.urls[0]);
    const width = Math.min(o.work ?? 640, img.naturalWidth);
    const height = Math.round(width * img.naturalHeight / img.naturalWidth);
    const canvas = host.ownerDocument.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    Object.assign(canvas.style, {
      width: "100%",
      height: "100%",
      display: "block",
      touchAction: "pan-y"
    });
    host.appendChild(canvas);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, width, height);
    const colour = ctx.getImageData(0, 0, width, height);
    if (!burnWanted(env2)) {
      return {
        state: "colour",
        coverage: () => 1,
        slow: () => false,
        dispose: () => canvas.remove()
      };
    }
    return live(host, canvas, ctx, colour, o);
  }
  function live(host, canvas, ctx, colour, o) {
    const { width, height } = colour;
    const veil = renderVeil(colour, { mode: o.mode ?? "halftone", cell: o.cell, ink: o.ink, paper: o.paper });
    const mask = makeBurnMask(width, height);
    const frame = ctx.createImageData(width, height);
    frame.data.set(veil.data);
    ctx.putImageData(frame, 0, 0);
    let last = null, slow = false;
    let box = null;
    const loop = frameLoop(() => {
      if (box) {
        blendBurn(frame.data, colour.data, veil.data, mask, width, height, box);
        ctx.putImageData(
          frame,
          0,
          0,
          box.x0,
          box.y0,
          box.x1 - box.x0 + 1,
          box.y1 - box.y0 + 1
        );
        box = null;
      }
      return false;
    }, makeBudget(8), () => {
      slow = true;
    });
    const radius = (o.radius ?? 56) * width / host.clientWidth;
    const at = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * width / r.width,
        y: (e.clientY - r.top) * height / r.height
      };
    };
    const touchBox = (a, b = a) => {
      const pad = Math.ceil(radius) + 2;
      const nb = {
        x0: Math.floor(Math.min(a.x, b.x) - pad),
        y0: Math.floor(Math.min(a.y, b.y) - pad),
        x1: Math.ceil(Math.max(a.x, b.x) + pad),
        y1: Math.ceil(Math.max(a.y, b.y) + pad)
      };
      box = box ? {
        x0: Math.min(box.x0, nb.x0),
        y0: Math.min(box.y0, nb.y0),
        x1: Math.max(box.x1, nb.x1),
        y1: Math.max(box.y1, nb.y1)
      } : nb;
    };
    const move = (e) => {
      if (slow && e.pointerType !== "touch") return;
      const p = at(e), from = last ?? p;
      mask.burnLine(from.x, from.y, p.x, p.y, radius);
      touchBox(from, p);
      last = p;
      loop.wake();
    };
    const leave = () => {
      last = null;
      mask.clear();
      box = null;
      frame.data.set(veil.data);
      ctx.putImageData(frame, 0, 0);
    };
    let timer;
    const lift = (e) => {
      clearTimeout(timer);
      if (e.pointerType === "touch") timer = setTimeout(leave, 900);
      else leave();
    };
    const down = (e) => {
      clearTimeout(timer);
      last = null;
      move(e);
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerleave", lift);
    canvas.addEventListener("pointerup", lift);
    return {
      state: "veil",
      coverage: () => mask.coverage(),
      slow: () => slow,
      dispose() {
        loop();
        clearTimeout(timer);
        canvas.removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerdown", down);
        canvas.removeEventListener("pointerleave", lift);
        canvas.removeEventListener("pointerup", lift);
        canvas.remove();
      }
    };
  }
  function load(doc, src) {
    return new Promise((res, rej) => {
      const im = doc.createElement("img");
      im.crossOrigin = "anonymous";
      im.onload = () => res(im);
      im.onerror = () => rej(new Error(`picture did not load: ${src}`));
      im.src = src;
    });
  }

  // lab/cap-map/web-c/cursor-image/entry.ts
  var env = detectEnv();
  var own = ["oud", "dallah", "dates", "abaya"].map((n) => `pictures/${n}.png`);
  var trail = document.getElementById("trail");
  var burn = document.getElementById("burn");
  var w = window;
  w.__trail = mountImageTrail(trail, own, env, { cap: 8, gap: 70, size: 140 });
  mountBurnThrough(burn, own[0], env, {
    mode: "halftone",
    cell: 6,
    radius: 70
  }).then((b) => {
    w.__burn = b;
    document.body.dataset.ready = "1";
  });
})();
