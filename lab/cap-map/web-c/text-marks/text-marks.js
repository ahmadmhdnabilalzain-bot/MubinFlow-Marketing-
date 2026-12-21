"use strict";
var TM = (() => {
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

  // src/fx/text-marks/index.ts
  var index_exports = {};
  __export(index_exports, {
    FLOOR: () => FLOOR,
    contrastRatio: () => contrastRatio,
    findRange: () => findRange,
    legibleMark: () => legibleMark,
    markContrast: () => markContrast,
    markPhrase: () => markPhrase,
    mergeLineRects: () => mergeLineRects,
    parseHex: () => parseHex,
    reduced: () => reduced,
    startEdge: () => startEdge,
    trueFocus: () => trueFocus
  });

  // src/fx/text-marks/lines.ts
  var wide = (b) => b.right - b.left;
  var tall = (b) => b.bottom - b.top;
  function sameLine(a, b) {
    const over2 = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return over2 > 0.5 * Math.min(tall(a), tall(b));
  }
  var join = (a, b) => ({
    left: Math.min(a.left, b.left),
    top: Math.min(a.top, b.top),
    right: Math.max(a.right, b.right),
    bottom: Math.max(a.bottom, b.bottom)
  });
  var plain = (r) => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
  function mergeLineRects(rects) {
    const lines = [];
    const sorted = rects.map(plain).filter((r) => wide(r) >= 0.5 && tall(r) > 0).sort((a, b) => a.top - b.top || a.left - b.left);
    for (const r of sorted) {
      const at = lines.findIndex((l) => sameLine(l, r));
      if (at < 0) lines.push({ ...r });
      else lines[at] = join(lines[at], r);
    }
    return lines.sort((a, b) => a.top - b.top);
  }
  var startEdge = (dir) => dir === "rtl" ? "right" : "left";

  // src/fx/text-marks/marks.ts
  var REDUCED = "(prefers-reduced-motion: reduce)";
  var reduced = () => typeof matchMedia === "function" && matchMedia(REDUCED).matches;
  function flatten(nodes) {
    let text = "";
    const at = [];
    for (const n of nodes) {
      for (let i = 0; i < n.length; i++) {
        const sp = /\s/.test(n.data[i]);
        if (sp && (text === "" || text.endsWith(" "))) continue;
        text += sp ? " " : n.data[i];
        at.push([n, i]);
      }
    }
    return { text, at };
  }
  function findRange(root, phrase, nth = 0) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) nodes.push(n);
    const { text, at } = flatten(nodes);
    const want = phrase.replace(/\s+/g, " ").trim();
    let i = -1;
    for (let k = 0; k <= nth && want; k++) i = text.indexOf(want, i + 1);
    if (i < 0 || !want) return null;
    const [sn, so] = at[i], [en, eo] = at[i + want.length - 1];
    const r = document.createRange();
    r.setStart(sn, so);
    r.setEnd(en, eo + 1);
    return r;
  }
  function place(el, b, root, o) {
    const x = b.left - root.left, y = b.top - root.top;
    const h = b.bottom - b.top;
    const top = o.kind === "highlight" ? y - 2 : o.kind === "underline" ? y + h - o.thickness + 1 : y + h / 2 - o.thickness / 2;
    const height = o.kind === "highlight" ? h + 4 : o.thickness;
    Object.assign(el.style, {
      left: `${x - (o.kind === "highlight" ? 3 : 0)}px`,
      top: `${top}px`,
      width: `${b.right - b.left + (o.kind === "highlight" ? 6 : 0)}px`,
      height: `${height}px`
    });
  }
  function build(root, range, layer, o) {
    const kind = o.kind ?? "highlight";
    const edge = startEdge(getComputedStyle(root).direction);
    const rr = root.getBoundingClientRect();
    layer.textContent = "";
    return mergeLineRects([...range.getClientRects()]).map((b) => {
      const el = document.createElement("span");
      el.className = `mf-mark mf-mark-${kind}`;
      el.setAttribute("aria-hidden", "true");
      Object.assign(el.style, {
        position: "absolute",
        pointerEvents: "none",
        borderRadius: kind === "highlight" ? "0.2em" : "0",
        background: o.colour ?? "currentColor",
        opacity: kind === "highlight" ? String(o.alpha ?? 0.35) : "1",
        zIndex: kind === "highlight" ? "-1" : "1",
        transformOrigin: `${edge} center`
      });
      place(el, b, rr, { kind, thickness: o.thickness ?? 3 });
      layer.append(el);
      return el;
    });
  }
  function markPhrase(root, phrase, o = {}) {
    const range = findRange(root, phrase, o.nth ?? 0);
    if (!range) return null;
    const was = { pos: root.style.position, iso: root.style.isolation };
    if (getComputedStyle(root).position === "static") {
      root.style.position = "relative";
    }
    root.style.isolation = "isolate";
    const layer = document.createElement("span");
    layer.className = "mf-marks";
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:absolute;inset:0;pointer-events:none";
    root.append(layer);
    const h = {
      boxes: [],
      animations: [],
      finished: Promise.resolve(),
      layout: () => {
        h.animations.forEach((a) => a.cancel());
        h.animations = [];
        h.boxes = build(root, range, layer, o);
      },
      revert: () => {
        ro?.disconnect();
        h.animations.forEach((a) => a.cancel());
        layer.remove();
        root.style.position = was.pos;
        root.style.isolation = was.iso;
      }
    };
    h.layout();
    if (o.animate !== false && !reduced()) sweep(h, o.duration ?? 600);
    let size = `${root.clientWidth}x${root.clientHeight}`;
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
      const now = `${root.clientWidth}x${root.clientHeight}`;
      if (now !== size) {
        size = now;
        h.layout();
      }
    }) : null;
    ro?.observe(root);
    return h;
  }
  function sweep(h, ms) {
    h.animations = h.boxes.map((el, i) => el.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      {
        duration: ms,
        delay: i * ms,
        easing: "cubic-bezier(.22,.8,.2,1)",
        fill: "both"
      }
    ));
    h.finished = Promise.all(h.animations.map((a) => a.finished)).then(() => void 0, () => void 0);
  }

  // src/split-text.ts
  var ARABIC_RANGES = [
    [1536, 1791],
    [1872, 1919],
    [2160, 2207],
    [2208, 2303],
    [64336, 65023],
    [65136, 65279]
  ];
  var CURSIVE_RANGES = [
    ...ARABIC_RANGES,
    [1792, 1871],
    [2112, 2143],
    [6144, 6319]
  ];
  var inRanges = (r, s) => [...s].some((ch) => {
    const c = ch.codePointAt(0);
    return r.some(([a, b]) => c >= a && c <= b);
  });
  var isCursive = (s) => inRanges(CURSIVE_RANGES, s);
  function splitWords(text) {
    return text.split(/\s+/).filter(Boolean);
  }
  function splitGraphemes(text) {
    const seg = new Intl.Segmenter(void 0, { granularity: "grapheme" });
    return [...seg.segment(text)].map((s) => s.segment);
  }
  function effectiveMode(text, want) {
    return want === "chars" && isCursive(text) ? "words" : want;
  }
  function groupByTop(tops, tolerance = 2) {
    const lines = [];
    let last = Number.NaN;
    tops.forEach((t, i) => {
      if (lines.length === 0 || Math.abs(t - last) > tolerance) {
        lines.push([]);
        last = t;
      }
      lines[lines.length - 1].push(i);
    });
    return lines;
  }
  function span(doc, cls, text) {
    const s = doc.createElement("span");
    s.className = cls;
    s.textContent = text;
    s.style.display = "inline-block";
    s.setAttribute("aria-hidden", "true");
    return s;
  }
  function wordSpans(el, text) {
    const doc = el.ownerDocument;
    el.textContent = "";
    return splitWords(text).flatMap((w, i, all) => {
      const s = span(doc, "split-word", w);
      el.append(s);
      if (i < all.length - 1) el.append(doc.createTextNode(" "));
      return [s];
    });
  }
  function charSpans(el, text) {
    const doc = el.ownerDocument;
    el.textContent = "";
    const out = [];
    splitWords(text).forEach((w, wi, all) => {
      const word = doc.createElement("span");
      word.style.display = "inline-block";
      word.setAttribute("aria-hidden", "true");
      for (const g of splitGraphemes(w)) {
        const c = span(doc, "split-char", g);
        word.append(c);
        out.push(c);
      }
      el.append(word);
      if (wi < all.length - 1) el.append(doc.createTextNode(" "));
    });
    return out;
  }
  function lineSpans(el, text) {
    const words = wordSpans(el, text);
    const lines = groupByTop(words.map((w) => w.offsetTop));
    el.textContent = "";
    const doc = el.ownerDocument;
    return lines.map((idx, n) => {
      const line = span(doc, "split-line", idx.map((i) => splitWords(text)[i]).join(" "));
      el.append(line);
      if (n < lines.length - 1) el.append(doc.createTextNode(" "));
      line.style.display = "block";
      return line;
    });
  }
  function splitElement(el, want) {
    const text = (el.textContent ?? "").trim();
    const original = el.innerHTML;
    const mode = effectiveMode(text, want);
    el.setAttribute("aria-label", text);
    const parts = mode === "chars" ? charSpans(el, text) : mode === "lines" ? lineSpans(el, text) : wordSpans(el, text);
    return {
      parts,
      mode,
      revert: () => {
        el.innerHTML = original;
        el.removeAttribute("aria-label");
      }
    };
  }

  // src/scroll/split.ts
  function splitSafe(el, want) {
    const cursive = isCursive(el.textContent ?? "");
    const s = splitElement(el, want);
    if (cursive) {
      el.style.letterSpacing = "0";
      el.style.setProperty("font-kerning", "normal");
    }
    s.parts.forEach((p, i) => p.style.setProperty("--i", String(i)));
    return { ...s, cursive, revert: () => {
      s.revert();
      el.style.removeProperty("letter-spacing");
      el.style.removeProperty("font-kerning");
    } };
  }

  // src/fx/text-marks/focus.ts
  function trueFocus(el, o = {}) {
    const s = splitSafe(el, "words");
    const words = s.parts;
    const calm = reduced();
    const px = o.blur ?? 4;
    let at = 0, timer;
    const setActive = (i) => {
      at = (i % words.length + words.length) % words.length;
      words.forEach((w, k) => {
        w.style.display = "inline-block";
        w.style.transition = calm ? "none" : "filter 300ms ease";
        w.style.filter = calm || k === at ? "none" : `blur(${px}px)`;
        w.style.textDecoration = calm && k === at ? "underline" : "none";
        w.toggleAttribute("data-focus", k === at);
      });
    };
    setActive(0);
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = void 0;
    };
    if (o.auto !== false && !calm && words.length > 1) {
      timer = setInterval(() => setActive(at + 1), o.interval ?? 900);
    }
    return {
      words,
      active: () => at,
      setActive,
      stop,
      revert: () => {
        stop();
        s.revert();
      }
    };
  }

  // src/fx/text-marks/contrast.ts
  function parseHex(hex) {
    const h = hex.replace("#", "");
    const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
    const n = parseInt(full, 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  var lin = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  var lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  function contrastRatio(a, b) {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  }
  function over(top, alpha, base) {
    const mix = (i) => Math.round(top[i] * alpha + base[i] * (1 - alpha));
    return [mix(0), mix(1), mix(2)];
  }
  var FLOOR = { highlight: 4.5, underline: 3, strike: 3 };
  function markContrast(p, kind, alpha = 1) {
    if (kind === "highlight") {
      return contrastRatio(p.text, over(p.mark, alpha, p.bg));
    }
    return contrastRatio(over(p.mark, alpha, p.bg), p.bg);
  }
  function legibleMark(p, kind, alpha = 1) {
    const floor = FLOOR[kind];
    let mark = p.mark, a = alpha;
    for (let i = 0; i < 40; i++) {
      const ratio = markContrast({ ...p, mark }, kind, a);
      if (ratio >= floor) return { mark, alpha: a, ratio };
      if (kind === "highlight") a = Math.max(0, a - 0.05);
      else mark = over(p.text, 0.1, mark);
    }
    return { mark, alpha: a, ratio: markContrast({ ...p, mark }, kind, a) };
  }
  return __toCommonJS(index_exports);
})();
