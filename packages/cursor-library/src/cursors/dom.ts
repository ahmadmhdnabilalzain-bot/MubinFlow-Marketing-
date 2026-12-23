// Cursors that move or wrap page elements: magnetic buttons, the glass
// lens and the weight wave through a headline. Each undoes what it did
// in `dispose`. They need the stage element (`m.stage`).
import { dot, line, tag } from "../draw";
import { clamp, damp, num, rgba } from "../math";
import { COOL, ON_DARK, WARM } from "../colours";
import type { MarketingCursorDef, MarketingCursorMake } from "../types";

function stageOf(m: MarketingCursorMake, who: string): HTMLElement {
  if (!m.stage) throw new Error(`${who} needs the stage element`);
  return m.stage;
}

export const MAGNETIC: MarketingCursorDef = { id: "magnetic",
  name: "Magnetic buttons", kind: "field", colours: WARM,
  about: "Buttons lean toward your pointer. A thin tension line joins "
    + "the button centre to the pointer, a dashed outline marks where "
    + "the button rests and a small readout shows the pull from 0 to 1.",
  extras: [
    { key: "reach", label: "Reach", min: 40, max: 300, step: 5,
      default: 140 },
    { key: "pull", label: "Pull", min: 0.05, max: 0.8, step: 0.01,
      default: 0.35 },
    { key: "ease", label: "Spring", min: 4, max: 30, step: 1, default: 12 }],
  create: (m) => {
    const stage = stageOf(m, "magnetic");
    const els = [...stage.querySelectorAll<HTMLElement>("[data-magnetic]")];
    const rest = els.map((e) => { const a = e.getBoundingClientRect(),
      s = stage.getBoundingClientRect();
      return { cx: a.left - s.left + a.width / 2, cy: a.top - s.top
        + a.height / 2, w: a.width, h: a.height, ox: 0, oy: 0, k: 0 }; });
    return {
      alive: () => rest.some((r) => Math.abs(r.ox) + Math.abs(r.oy) > 0.1),
      step(f) {
        rest.forEach((r, i) => {
          const dx = f.x - r.cx, dy = f.y - r.cy, d = Math.hypot(dx, dy);
          const R = num(m.s, "reach"), k = f.inside ? clamp(1 - d / R, 0,
            1) : 0;
          r.k = damp(r.k, k, num(m.s, "ease"), f.dt);
          r.ox = damp(r.ox, dx * k * num(m.s, "pull"), num(m.s, "ease"),
            f.dt);
          r.oy = damp(r.oy, dy * k * num(m.s, "pull"), num(m.s, "ease"),
            f.dt);
          els[i]!.style.transform = `translate(${r.ox.toFixed(2)}px,`
            + `${r.oy.toFixed(2)}px)`;
        });
      },
      draw(g, f) {
        const c0 = String(m.s["colour0"]), c1 = String(m.s["colour1"]);
        for (const r of rest) {
          g.setLineDash([4, 3]); g.strokeStyle = rgba(c0, 0.5);
          g.lineWidth = 1; g.strokeRect(r.cx - r.w / 2, r.cy - r.h / 2,
            r.w, r.h); g.setLineDash([]);
          if (r.k > 0.02 && f.inside) {
            line(g, r.cx + r.ox, r.cy + r.oy, f.x, f.y, rgba(c1,
              0.4 + r.k * 0.5), 1);
            tag(g, r.k.toFixed(2), r.cx + r.ox + r.w / 2 + 6,
              r.cy + r.oy - 9, "rgba(16,21,28,.88)", c1);
          }
        }
        if (f.inside) dot(g, f.x, f.y, 3, c1);
      },
      dispose() { els.forEach((e) => { e.style.transform = ""; }); },
    };
  } };

const FILTER_NS = "http://www.w3.org/2000/svg";

/** A displacement map: calm in the middle, pulling inward at the rim. */
function lensMap(size: number, bend: number): string {
  const cv = document.createElement("canvas"); cv.width = cv.height = size;
  const g = cv.getContext("2d")!, img = g.createImageData(size, size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5) / size * 2 - 1, dy = (y + 0.5) / size * 2 - 1;
      const d = Math.hypot(dx, dy), e = clamp((d - 0.55) / 0.45, 0, 1) ** 2;
      const o = (y * size + x) * 4;
      img.data[o] = 128 - (dx / (d || 1)) * e * bend * 127;
      img.data[o + 1] = 128 - (dy / (d || 1)) * e * bend * 127;
      img.data[o + 2] = 128; img.data[o + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return cv.toDataURL();
}

function glassLens(stage: HTMLElement, id: string, bend: number,
  px: number): { el: HTMLElement; off: () => void } {
  const svg = document.createElementNS(FILTER_NS, "svg");
  svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  svg.innerHTML = `<filter id="${id}" x="0" y="0" width="100%" `
    + `height="100%" color-interpolation-filters="sRGB"><feImage `
    + `href="${lensMap(128, bend)}" x="0" y="0" width="${px}" `
    + `height="${px}" result="m"/><feDisplacementMap in="SourceGraphic" `
    + `in2="m" scale="${(bend * 46).toFixed(1)}" xChannelSelector="R" `
    + `yChannelSelector="G"/></filter>`;
  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  const url = `url(#${id})`;
  const fx = CSS.supports("backdrop-filter", url) ? url
    : "blur(1.5px) saturate(1.3)";
  el.style.cssText = `position:absolute;left:0;top:0;width:${px}px;`
    + `height:${px}px;margin:${-px / 2}px 0 0 ${-px / 2}px;`
    + "border-radius:50%;pointer-events:none;z-index:2147482999;"
    + `backdrop-filter:${fx};-webkit-backdrop-filter:${fx};opacity:0;`
    + "box-shadow:inset 0 0 0 1px rgba(255,255,255,.7),"
    + "inset 0 6px 12px -6px rgba(255,255,255,.8),0 8px 24px "
    + "rgba(16,21,28,.18)";
  stage.append(svg, el);
  return { el, off: () => { svg.remove(); el.remove(); } };
}

export const LIQUID_GLASS: MarketingCursorDef = { id: "liquid-glass",
  name: "Liquid glass", kind: "lens", colours: COOL,
  about: "A clear glass lens rides on the pointer: the centre stays "
    + "sharp so you always see what you click and only the rim bends "
    + "the light, with a thin bright edge and a soft highlight.",
  extras: [
    { key: "diameter", label: "Diameter", min: 60, max: 260, step: 2,
      default: 120 },
    { key: "bend", label: "Bend", min: 0, max: 1, step: 0.05, default: 0.6 },
    { key: "follow", label: "Follow", min: 4, max: 40, step: 1, default: 22 }],
  create: (m) => {
    const px = num(m.s, "diameter") * num(m.s, "size");
    const lens = glassLens(stageOf(m, "liquid-glass"),
      `mf-lens-${m.seed}-a`, num(m.s, "bend"), px);
    let x = -999, y = -999, o = 0;
    return {
      alive: () => o > 0.01,
      step(f) {
        if (x === -999) { x = f.x; y = f.y; }
        x = damp(x, f.x, num(m.s, "follow"), f.dt);
        y = damp(y, f.y, num(m.s, "follow"), f.dt);
        o = damp(o, f.inside ? 1 : 0, 14, f.dt);
        lens.el.style.transform = `translate(${x}px,${y}px)`;
        lens.el.style.opacity = String(o);
      },
      draw() { /* the lens is a page element */ },
      dispose: lens.off,
    };
  } };

export const LIQUID_GLASS_TRAIL: MarketingCursorDef = {
  id: "liquid-glass-trail", name: "Liquid glass trail", kind: "lens",
  colours: COOL,
  about: "A sheet of liquid glass follows the pointer and bends "
    + "whatever it passes over: the middle stays calm, the edges pull the "
    + "page inward, with a soft glow and a bright rim; the sheet thins "
    + "out and melts away when you stop.",
  extras: [
    { key: "diameter", label: "Diameter", min: 60, max: 240, step: 2,
      default: 110 },
    { key: "pieces", label: "Pieces", min: 2, max: 6, step: 1, default: 4 },
    { key: "bend", label: "Bend", min: 0, max: 1, step: 0.05, default: 0.55 }],
  create: (m) => {
    const px = num(m.s, "diameter") * num(m.s, "size");
    const n = Math.round(num(m.s, "pieces"));
    const stage = stageOf(m, "liquid-glass-trail");
    const lenses = Array.from({ length: n }, (_, i) => ({
      ...glassLens(stage, `mf-lens-${m.seed}-t${i}`, num(m.s, "bend"), px),
      x: -999, y: -999 }));
    return {
      // Out of the stage the sheet is invisible: nothing left to draw.
      alive: () => false,
      step(f) {
        let tx = f.x, ty = f.y;
        const melt = clamp(f.speed / 400, 0, 1);
        lenses.forEach((l, i) => {
          if (l.x === -999) { l.x = f.x; l.y = f.y; }
          l.x = damp(l.x, tx, 22 - i * 3.5, f.dt);
          l.y = damp(l.y, ty, 22 - i * 3.5, f.dt);
          tx = l.x; ty = l.y;
          const s = i === 0 ? 1 : lerp1(0.25, 0.9 - i * 0.12, melt);
          l.el.style.transform = `translate(${l.x}px,${l.y}px) scale(${
            s.toFixed(3)})`;
          l.el.style.opacity = f.inside ? String(1 - i * 0.12) : "0";
        });
      },
      draw() { /* the lenses are page elements */ },
      dispose() { lenses.forEach((l) => l.off()); },
    };
  } };
const lerp1 = (a: number, b: number, t: number): number => a + (b - a) * t;

export const VARIABLE_TYPE: MarketingCursorDef = { id: "variable-type",
  name: "Variable type wave", kind: "text", colours: ON_DARK,
  about: "A soft wave of weight follows your pointer across the "
    + "headline: letters near it grow heavy and ease back to light as it "
    + "leaves. Mark the headline with data-cursor-type (the first h1 or "
    + "h2 otherwise).",
  extras: [
    { key: "min", label: "Lightest weight", min: 100, max: 500, step: 10,
      default: 200 },
    { key: "max", label: "Heaviest weight", min: 500, max: 900, step: 10,
      default: 800 },
    { key: "reach", label: "Wave width", min: 40, max: 400, step: 10,
      default: 160 },
    { key: "ease", label: "Ease", min: 2, max: 30, step: 1, default: 10 }],
  create: (m) => {
    const stage = stageOf(m, "variable-type");
    const host = stage.querySelector<HTMLElement>("[data-cursor-type]")
      ?? stage.querySelector<HTMLElement>("h1,h2");
    if (!host) throw new Error("variable-type needs a headline in the stage");
    const original = host.innerHTML, text = host.textContent ?? "";
    // Joined scripts lose their shapes if cut into letters: cut Arabic
    // into words. A screen reader gets the headline once, whole, as its
    // name; the pieces are hidden from it. A name is passed over on a
    // plain element, so such a host also gets the role that carries it.
    const pieces = /\p{Script=Arabic}/u.test(text)
      ? text.split(/(\s+)/).filter(Boolean) : [...text];
    const label = host.getAttribute("aria-label");
    const plain = host.matches?.("h1,h2,h3,h4,h5,h6,a,button,[role]")
      === false;
    if (plain) host.setAttribute("role", "img");
    host.setAttribute("aria-label", text);
    host.textContent = "";
    const spans = pieces.map((ch) => { const s = document
      .createElement("span"); s.textContent = ch; s.style.display =
      "inline-block"; s.style.whiteSpace = "pre";
      s.setAttribute?.("aria-hidden", "true"); host.append(s); return s; });
    const w = spans.map(() => num(m.s, "min"));
    return {
      alive: () => w.some((v) => v - num(m.s, "min") > 1),
      step(f) {
        const sr = stage.getBoundingClientRect();
        spans.forEach((s, i) => {
          const r = s.getBoundingClientRect();
          const cx = r.left - sr.left + r.width / 2;
          const cy = r.top - sr.top + r.height / 2;
          const d = Math.hypot(f.x - cx, (f.y - cy) * 0.5);
          const k = f.inside ? Math.exp(-((d / num(m.s, "reach")) ** 2)) : 0;
          w[i] = damp(w[i]!, num(m.s, "min") + (num(m.s, "max")
            - num(m.s, "min")) * k, num(m.s, "ease"), f.dt);
          s.style.fontVariationSettings = `"wght" ${Math.round(w[i]!)}`;
          s.style.fontWeight = String(Math.round(w[i]! / 100) * 100);
        });
      },
      draw() { /* the headline is a page element */ },
      dispose() {
        host.innerHTML = original;
        if (plain) host.removeAttribute("role");
        if (label === null) host.removeAttribute("aria-label");
        else host.setAttribute("aria-label", label);
      },
    };
  } };
