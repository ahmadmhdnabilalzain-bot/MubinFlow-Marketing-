// Turns the page's raw counts into design tokens: what the look is,
// as numbers a designer can use. Pure; the page is read elsewhere.
import type { RawBrand, Style } from "./inpage-brand";

type Counted = Record<string, number>;
const top = (m: Counted, n: number) => Object.entries(m)
  .sort((a, b) => b[1] - a[1]).slice(0, n);
const total = (m: Counted) => Object.values(m).reduce((a, b) => a + b, 0);

/** Hue, saturation and lightness of a #rrggbb colour. */
export function hsl(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)
    / 255) as [number, number, number];
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2
    : (r - g) / d + 4;
  return [Math.round(((h * 60) + 360) % 360), s, l];
}

function palette(raw: RawBrand) {
  const sum: Counted = {};
  const bgT = total(raw.bg) || 1, txT = total(raw.text) || 1;
  for (const [k, v] of Object.entries(raw.bg)) sum[k] = (sum[k] ?? 0)
    + v / bgT;
  for (const [k, v] of Object.entries(raw.text)) sum[k] = (sum[k] ?? 0)
    + v / txT * 0.5;
  const all = total(sum) || 1;
  return top(sum, 10).map(([hex, w]) => ({ hex,
    share: Math.round(w / all * 1000) / 1000,
    asBackground: Math.round((raw.bg[hex] ?? 0) / bgT * 1000) / 1000,
    asText: Math.round((raw.text[hex] ?? 0) / txT * 1000) / 1000 }));
}

function fontRole(m: Counted) {
  const t = total(m) || 1;
  const rows = top(m, 12).map(([k, n]) => { const [f, s, w] = k.split("|");
    return { family: f!, size: Number(s), weight: Number(w), n }; });
  const fam: Counted = {};
  for (const r of rows) fam[r.family] = (fam[r.family] ?? 0) + r.n;
  return { family: top(fam, 1)[0]?.[0] ?? null,
    families: top(fam, 3).map(([f]) => f),
    sizes: [...new Set(rows.map((r) => r.size))].sort((a, b) => a - b),
    weights: [...new Set(rows.map((r) => r.weight))].sort((a, b) => a - b),
    share: Math.round(total(fam) / t * 100) / 100 };
}

function scale(m: Counted) {
  const vals = top(m, 12).map(([k]) => Number(k)).sort((a, b) => a - b);
  const n = total(m) || 1;
  const on = (u: number) => top(m, 12).filter(([k]) => Number(k) % u === 0)
    .reduce((a, [, c]) => a + c, 0) / n;
  const base = on(8) >= 0.6 ? 8 : on(4) >= 0.6 ? 4 : 1;
  return { values: vals, base };
}

const styleOut = (b: { style: Style; text: string; count: number }) =>
  ({ ...b.style, example: b.text, count: b.count });

/** The tokens of a page. `shot` is the main colours of its first
 * screen's picture. */
export function buildTokens(raw: RawBrand,
  shot: { hex: string; share: number }[]) {
  const pal = palette(raw);
  const bgTop = top(raw.bg, 1)[0]?.[0] ?? raw.pageBg;
  const txTop = top(raw.text, 1)[0]?.[0] ?? "#000000";
  const btn = [...raw.buttons].sort((a, b) => b.count - a.count);
  const loud0 = [btn[0]?.style.bg, ...pal.map((p) => p.hex)].filter(
    (h): h is string => !!h && hsl(h)[1] > 0.25 && hsl(h)[2] > 0.1
    && hsl(h)[2] < 0.92);
  const loud = [...loud0.filter((h) => hsl(h)[1] > 0.45), ...loud0];
  const links = [...raw.links].sort((a, b) => b.count - a.count);
  const radii = top(raw.radius, 5).map(([k, n]) => ({ px: Number(k), n }));
  return { source: "computed styles of the page, and its first screen",
    colour: { page: raw.pageBg, background: bgTop, text: txTop,
      accent: loud[0] ?? null, themeColour: raw.themeColour || null,
      palette: pal, firstScreen: shot },
    font: { headings: fontRole(raw.fonts.headings),
      body: fontRole(raw.fonts.body), buttons: fontRole(raw.fonts.buttons) },
    buttons: btn.slice(0, 4).map(styleOut),
    links: links.slice(0, 3),
    radius: { common: radii, pill: radii.some((r) => r.px >= 999) },
    spacing: scale(raw.space),
    logo: raw.logo, favicons: raw.icons, shareImage: raw.share || null };
}
