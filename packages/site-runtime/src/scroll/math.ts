// Pure maths for the scroll and type blocks. No DOM, so tests can
// prove each rule. Directions are written for left-to-right; a right-to-
// left page passes rtl=true and the result is mirrored.
export const clamp = (v: number, a = 0, b = 1): number =>
  Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;
export const remap = (v: number, a: number, b: number, c: number,
  d: number): number => lerp(c, d, clamp(b === a ? 0 : (v - a) / (b - a)));
export const easeOut = (t: number): number => 1 - (1 - clamp(t)) ** 3;

// Progress through a tall section whose child sticks: 0 when its top
// reaches the viewport top, 1 when its bottom reaches the viewport bottom.
export function pinProgress(top: number, height: number,
  viewH: number): number {
  const travel = height - viewH;
  return travel <= 0 ? 0 : clamp(-top / travel);
}

// Progress of an element crossing the viewport: 0 as it enters at the
// bottom edge, 1 as it leaves at the top edge.
export function crossProgress(top: number, height: number,
  viewH: number): number {
  return clamp((viewH - top) / (viewH + height));
}

// Sideways offset of a track. Left-to-right slides left (negative);
// right-to-left starts at the right edge and slides right (positive).
export function trackOffset(p: number, trackW: number, viewW: number,
  rtl: boolean): number {
  const d = Math.max(0, trackW - viewW) * clamp(p);
  return rtl ? d : -d;
}

// Height a section needs so vertical scroll drives the sideways travel.
export const sectionHeight = (trackW: number, viewW: number,
  viewH: number): number => viewH + Math.max(0, trackW - viewW);

export function frameIndex(p: number, count: number): number {
  return count <= 0 ? 0 : Math.min(count - 1, Math.floor(clamp(p) * count));
}

// Every step-th frame, always keeping the first and the last.
export function pickFrames(count: number, step: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < count; i += Math.max(1, step)) out.push(i);
  if (count > 0 && out[out.length - 1] !== count - 1) out.push(count - 1);
  return out;
}

// Nearest wanted frame to an index, so a skipped frame still draws.
export function nearest(have: number[], want: number): number {
  let best = have[0] ?? 0;
  for (const h of have) if (Math.abs(h - want) < Math.abs(best - want)) {
    best = h;
  }
  return best;
}

export interface Rect { x: number; y: number; w: number; h: number }
// Draw rectangle that covers the canvas and keeps the picture's shape.
export function coverRect(iw: number, ih: number, cw: number,
  ch: number): Rect {
  if (iw <= 0 || ih <= 0) return { x: 0, y: 0, w: cw, h: ch };
  const s = Math.max(cw / iw, ch / ih);
  const w = iw * s, h = ih * s;
  return { x: (cw - w) / 2, y: (ch - h) / 2, w, h };
}

export function counterValue(p: number, from: number, to: number,
  decimals: number): number {
  const v = lerp(from, to, easeOut(p));
  const k = 10 ** Math.max(0, decimals);
  return Math.round(v * k) / k;
}

// Western digits by default: figures in prices and reports stay the
// same across languages. Pass "native" to use the locale's own digits.
export function formatNumber(v: number, locale: string, decimals: number,
  numerals: "latn" | "native" = "latn"): string {
  const tag = numerals === "latn" ? `${locale}-u-nu-latn` : locale;
  return new Intl.NumberFormat(tag, { minimumFractionDigits: decimals,
    maximumFractionDigits: decimals }).format(v);
}

export type ClipKind = "up" | "down" | "start" | "end" | "circle";
// clip-path value for a reveal at progress p (0 hidden, 1 shown).
export function clipPath(kind: ClipKind, p: number, rtl: boolean): string {
  const hide = (1 - clamp(p)) * 100;
  const sideStart = rtl ? "right" : "left";
  switch (kind) {
    case "up": return `inset(${hide}% 0 0 0)`;
    case "down": return `inset(0 0 ${hide}% 0)`;
    case "circle": return `circle(${clamp(p) * 75}% at 50% 50%)`;
    case "start":
      return sideStart === "left" ? `inset(0 ${hide}% 0 0)` :
        `inset(0 0 0 ${hide}%)`;
    default:
      return sideStart === "left" ? `inset(0 0 0 ${hide}%)` :
        `inset(0 ${hide}% 0 0)`;
  }
}

// Weights for a wave that travels along n words as p goes 0 to 1.
export function waveWeights(n: number, p: number, lo: number,
  hi: number): number[] {
  return Array.from({ length: n }, (_, i) => {
    const centre = p * (n + 2) - 1;
    const d = Math.min(1, Math.abs(i - centre) / 2);
    return Math.round(lerp(hi, lo, d));
  });
}

export const fontVariation = (axes: Record<string, number>): string =>
  Object.entries(axes).map(([k, v]) => `"${k}" ${v}`).join(", ");

// @font-face for a variable font file: one file, a range of weights.
export function variableFontCss(family: string, url: string, min: number,
  max: number, format = "woff2"): string {
  return `@font-face{font-family:"${family}";src:url("${url}") ` +
    `format("${format}");font-weight:${min} ${max};font-display:swap}`;
}

export function cloneCount(contentW: number, viewW: number): number {
  return contentW <= 0 ? 0 : Math.max(1, Math.ceil(viewW / contentW));
}
// Seconds for one full loop at a speed in pixels a second.
export const marqueeDuration = (contentW: number, speed: number): number =>
  speed <= 0 ? 0 : contentW / speed;
// The loop slides by one content width. Left-to-right text drifts
// toward the start of reading (left); right-to-left drifts right.
export function marqueeKeyframes(width: number, rtl: boolean,
  reverse: boolean): { transform: string }[] {
  const sign = (rtl ? 1 : -1) * (reverse ? -1 : 1);
  return [{ transform: "translateX(0px)" },
    { transform: `translateX(${sign * width}px)` }];
}
