"use strict";
(() => {
  // src/fx/gallery-fx/reserve.ts
  function reserve(root2) {
    for (const img of Array.from(root2.querySelectorAll("img"))) {
      const w = Number(img.getAttribute("width"));
      const h = Number(img.getAttribute("height"));
      const box = img.parentElement;
      if (!(w > 0 && h > 0) || !box) continue;
      if (getComputedStyle(box).display === "inline") box.style.display = "block";
      box.style.width = "100%";
      box.style.aspectRatio = `${w} / ${h}`;
      img.style.cssText += ";display:block;width:100%;height:100%";
    }
  }
  var markReady = (root2) => root2.setAttribute("data-fx-ready", "");
  var unmark = (root2) => root2.removeAttribute("data-fx-ready");

  // src/fx/gallery-fx/expand.ts
  function flipDelta(first, last) {
    return {
      dx: first.x - last.x,
      dy: first.y - last.y,
      sx: first.w / last.w,
      sy: first.h / last.h
    };
  }
  var flipTransform = (d) => `translate(${d.dx}px, ${d.dy}px) scale(${d.sx}, ${d.sy})`;
  function fitBox(ratio, vw, vh, margin = 0.9) {
    let w = vw * margin, h = w * ratio;
    if (h > vh * margin) {
      h = vh * margin;
      w = h / ratio;
    }
    return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
  }
  var rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  };
  function mountExpand(root2, env2, o = {}) {
    const doc = root2.ownerDocument, dur = o.duration ?? 320;
    const sel = o.selector ?? "button";
    let stage = null, opener = null;
    let source = null, busy = false;
    const play = (el, from, to) => {
      if (env2.reducedMotion || !el.animate) return Promise.resolve();
      const a = [
        from ? flipTransform(from) : "none",
        to ? flipTransform(to) : "none"
      ];
      return el.animate(
        { transform: a },
        { duration: dur, easing: "cubic-bezier(.2,.7,.2,1)" }
      ).finished.then(() => void 0, () => void 0);
    };
    const open = (item) => {
      const img = item.querySelector("img");
      if (stage || !img) return;
      opener = item.querySelector(sel) ?? item;
      source = img;
      const first = rectOf(img);
      stage = build(doc, img, o.closeLabel ?? "Close", () => void close());
      doc.body.append(stage);
      root2.inert = true;
      const fig = stage.querySelector("figure");
      const last = fit(fig, img, doc);
      stage.dataset.state = "open";
      void play(fig, flipDelta(first, last), null);
      stage.querySelector("button").focus();
    };
    const close = async () => {
      if (!stage || busy) return;
      busy = true;
      const fig = stage.querySelector("figure");
      const back = flipDelta(rectOf(source), rectOf(fig));
      await play(fig, null, back);
      stage.remove();
      stage = null;
      busy = false;
      root2.inert = false;
      opener?.focus();
    };
    const onClick = (e) => {
      const hit = e.target.closest(sel);
      const item = hit?.closest("[data-fx-item]") ?? hit?.parentElement;
      if (hit && item && root2.contains(item)) open(item);
    };
    const onKey = (e) => {
      if (!stage) return;
      if (e.key === "Escape") {
        e.preventDefault();
        void close();
      }
      if (e.key === "Tab") {
        e.preventDefault();
        stage.querySelector("button").focus();
      }
    };
    reserve(root2);
    markReady(root2);
    root2.addEventListener("click", onClick);
    doc.addEventListener("keydown", onKey);
    return { open, close, isOpen: () => stage !== null, dispose() {
      root2.removeEventListener("click", onClick);
      doc.removeEventListener("keydown", onKey);
      stage?.remove();
      stage = null;
      unmark(root2);
      root2.inert = false;
    } };
  }
  function build(doc, img, label, onClose) {
    const st = doc.createElement("div");
    st.className = "fx-stage";
    st.setAttribute("role", "dialog");
    st.setAttribute("aria-modal", "true");
    st.setAttribute("aria-label", img.alt);
    const fig = doc.createElement("figure");
    const big = img.cloneNode(true);
    big.removeAttribute("loading");
    big.style.cssText = "display:block;width:100%;height:auto";
    fig.append(big);
    const cap = img.closest("li,figure")?.querySelector("figcaption");
    if (cap) fig.append(cap.cloneNode(true));
    const x = doc.createElement("button");
    x.type = "button";
    x.className = "fx-close";
    x.textContent = label;
    x.addEventListener("click", onClose);
    st.append(fig, x);
    st.addEventListener("click", (e) => {
      if (e.target === st) onClose();
    });
    return st;
  }
  function fit(fig, img, doc) {
    const w = Number(img.getAttribute("width")) || img.clientWidth || 1;
    const h = Number(img.getAttribute("height")) || img.clientHeight || 1;
    const win = doc.defaultView;
    const b = fitBox(h / w, win.innerWidth, win.innerHeight);
    Object.assign(fig.style, {
      position: "fixed",
      margin: "0",
      left: `${b.x}px`,
      top: `${b.y}px`,
      width: `${b.w}px`
    });
    return rectOf(fig);
  }

  // src/fx/gallery-fx/masonry.ts
  function columnCount(width, minColumn, gap, maxColumns = 6) {
    const fit2 = Math.floor((width + gap) / (minColumn + gap));
    return Math.max(1, Math.min(maxColumns, fit2));
  }
  function layoutMasonry(ratios, width, columns, gap, rtl, extra = 0) {
    const w = (width - gap * (columns - 1)) / columns;
    const tops = new Array(columns).fill(0);
    const placements = ratios.map((r, index) => {
      let column = 0;
      for (let c = 1; c < columns; c++) if (tops[c] < tops[column]) column = c;
      const h = w * r + extra, y = tops[column];
      tops[column] = y + h + gap;
      const slot = rtl ? columns - 1 - column : column;
      return { index, column, x: slot * (w + gap), y, w, h };
    });
    const height = Math.max(0, Math.max(...tops) - gap);
    return { placements, height, columns };
  }
  function ratioOf(el) {
    const img = el.querySelector("img");
    const w = Number(img?.getAttribute("width"));
    const h = Number(img?.getAttribute("height"));
    if (w > 0 && h > 0) return h / w;
    const d = Number(el.dataset.ratio);
    return d > 0 ? d : 1;
  }
  function mountMasonry(root2, env2, o = {}) {
    const gap = o.gap ?? 16, min = o.minColumn ?? 220, extra = o.extra ?? 0;
    const items = Array.from(root2.children);
    const ratios = items.map(ratioOf);
    reserve(root2);
    root2.style.position = "relative";
    let last = { placements: [], height: 0, columns: 0 };
    let first = true;
    const place = () => {
      const width = root2.clientWidth;
      const rtl = getComputedStyle(root2).direction === "rtl";
      const cols = columnCount(width, min, gap, o.maxColumns);
      last = layoutMasonry(ratios, width, cols, gap, rtl, extra);
      items.forEach((el, i) => apply(el, last.placements[i], first, env2));
      root2.style.height = `${last.height}px`;
      first = false;
      return last;
    };
    place();
    markReady(root2);
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    });
    ro.observe(root2);
    return { relayout: place, layout: () => last, dispose() {
      ro.disconnect();
      cancelAnimationFrame(frame);
      for (const el of items) el.removeAttribute("style");
      root2.style.removeProperty("height");
      unmark(root2);
    } };
  }
  function apply(el, p, first, env2) {
    const s = el.style;
    s.position = "absolute";
    s.left = "0";
    s.top = "0";
    s.width = `${p.w}px`;
    s.height = `${p.h}px`;
    s.transition = first || env2.reducedMotion ? "none" : "transform 320ms cubic-bezier(.2,.7,.2,1)";
    s.transform = `translate(${p.x}px, ${p.y}px)`;
  }

  // src/fx/gallery-fx/panels.ts
  function nextHead(key, i, n, rtl, horizontal) {
    const fwd = horizontal ? rtl ? "ArrowLeft" : "ArrowRight" : "ArrowDown";
    const back = horizontal ? rtl ? "ArrowRight" : "ArrowLeft" : "ArrowUp";
    if (key === fwd) return (i + 1) % n;
    if (key === back) return (i - 1 + n) % n;
    if (key === "Home") return 0;
    if (key === "End") return n - 1;
    return -1;
  }
  function mountPanels(root2, env2, o = {}) {
    const panels = Array.from(root2.querySelectorAll(".fx-panel"));
    const heads = panels.map((p) => p.querySelector("button"));
    const bodies = panels.map((p) => p.querySelector(".fx-body"));
    const single = o.single ?? true, grow = o.grow ?? 4;
    const open = /* @__PURE__ */ new Set();
    root2.style.display = "flex";
    panels.forEach((p, i) => {
      const id = `fx-body-${Math.random().toString(36).slice(2, 8)}`;
      bodies[i].id = id;
      bodies[i].setAttribute("role", "region");
      heads[i].setAttribute("aria-controls", id);
      bodies[i].setAttribute("aria-labelledby", heads[i].id || (heads[i].id = `${id}-h`));
      p.style.minWidth = "0";
      p.style.transition = "none";
    });
    const arm = requestAnimationFrame(() => requestAnimationFrame(() => panels.forEach((p) => {
      p.style.transition = env2.reducedMotion ? "none" : "flex-grow 360ms ease";
    })));
    const paint = () => panels.forEach((p, i) => {
      const on = open.has(i);
      heads[i].setAttribute("aria-expanded", String(on));
      bodies[i].hidden = !on;
      bodies[i].style.display = on ? "" : "none";
      p.style.flexGrow = on ? String(grow) : "1";
      p.dataset.open = String(on);
    });
    const toggle = (i) => {
      if (open.has(i)) {
        if (!single) open.delete(i);
      } else {
        if (single) open.clear();
        open.add(i);
      }
      paint();
    };
    const horizontal = () => getComputedStyle(root2).flexDirection.startsWith("row");
    const onKey = (e) => {
      const i = heads.indexOf(e.target);
      if (i < 0) return;
      const rtl = getComputedStyle(root2).direction === "rtl";
      const j = nextHead(e.key, i, heads.length, rtl, horizontal());
      if (j >= 0) {
        e.preventDefault();
        heads[j].focus();
      }
    };
    const clicks = heads.map((h, i) => {
      const f = () => toggle(i);
      h.addEventListener("click", f);
      return f;
    });
    root2.addEventListener("keydown", onKey);
    reserve(root2);
    toggle(o.initial ?? 0);
    markReady(root2);
    return {
      toggle,
      openIndexes: () => [...open].sort(),
      dispose() {
        cancelAnimationFrame(arm);
        unmark(root2);
        root2.removeEventListener("keydown", onKey);
        heads.forEach((h, i) => h.removeEventListener("click", clicks[i]));
      }
    };
  }

  // src/fx/gallery-fx/index.ts
  function mountGalleryFx(root2, mode2, env2, o = {}) {
    if (mode2 === "masonry") return mountMasonry(root2, env2, o);
    if (mode2 === "expand") return mountExpand(root2, env2, o);
    return mountPanels(root2, env2, o);
  }

  // scripts/gallery-fx-entry.ts
  var root = document.querySelector("[data-fx-root]");
  var mode = root.dataset.fxMode ?? "masonry";
  var env = { reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches };
  var api = mountGalleryFx(
    root,
    mode,
    env,
    mode === "masonry" ? { extra: 28 } : void 0
  );
  window.__fx = { mode, api };
})();
