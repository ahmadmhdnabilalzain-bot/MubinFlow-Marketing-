// Colour maths for the app judge: parse CSS colours (hex, rgb, oklch),
// composite alpha, and give WCAG contrast ratios. No dependencies.

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const enc = (c) => {
  const v = clamp01(c);
  return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
};
const dec = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** OKLCH (L 0..1, C, h degrees) to sRGB 0..255. */
export function oklchToRgb(L, C, h) {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    enc(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    enc(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    enc(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

const num = (s) => (s.endsWith('%') ? parseFloat(s) / 100 : parseFloat(s));

/** Parses "#rgb", "#rrggbb", "rgb()/rgba()", "oklch()" to {r,g,b,a}. */
export function parseColour(text) {
  const t = String(text).trim().toLowerCase();
  let m = t.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
  }
  const n3 = '([\\d.]+)[ ,]+([\\d.]+)[ ,]+([\\d.]+)';
  const al = '(?:\\s*[,/]\\s*([\\d.%]+))?';
  m = t.match(new RegExp(`^rgba?\\(\\s*${n3}${al}\\s*\\)$`));
  if (m) return { r: +m[1], g: +m[2], b: +m[3],
    a: m[4] === undefined ? 1 : num(m[4]) };
  const o3 = '([\\d.%]+)\\s+([\\d.]+)\\s+([\\d.]+)';
  m = t.match(new RegExp(`^oklch\\(\\s*${o3}(?:\\s*/\\s*([\\d.%]+))?\\s*\\)$`));
  if (m) {
    const [r, g, b] = oklchToRgb(num(m[1]), +m[2], +m[3]);
    return { r, g, b, a: m[4] === undefined ? 1 : num(m[4]) };
  }
  throw new Error(`cannot read colour: ${text}`);
}

/** Puts a translucent colour over an opaque one. */
export function over(fg, bg) {
  const a = fg.a;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a), a: 1 };
}

export function luminance({ r, g, b }) {
  return 0.2126 * dec(r) + 0.7152 * dec(g) + 0.0722 * dec(b);
}

/** WCAG 2 contrast ratio of two colours (fg over bg when translucent). */
export function ratio(fg, bg) {
  const f = fg.a < 1 ? over(fg, bg) : fg;
  const [hi, lo] = [luminance(f), luminance(bg)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** A text size counts as large from 24 px, or 18.66 px when bold. */
export const minRatio = (px, weight) =>
  px >= 24 || (px >= 18.66 && weight >= 700) ? 3 : 4.5;
