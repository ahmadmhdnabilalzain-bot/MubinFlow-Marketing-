// Logo gate: colour (LEDGER 4ta; owner items 51, 58, 61, 62, 67, 74,
// 130, and 52, 72 as the stricter neighbours). At most two colours,
// no alpha, no neon, no default red or green, flat mono and grey
// versions that still read, and the palette written down four ways.
import { render, viewBoxOf } from './logo-ban-raster.mjs';

const fault = (ban, code, msg) => `ban-${ban} ${code}: ${msg}`;
const NAMED = { red: '#ff0000', lime: '#00ff00', black: '#000000',
  white: '#ffffff', cyan: '#00ffff', aqua: '#00ffff', magenta: '#ff00ff',
  fuchsia: '#ff00ff', green: '#008000', blue: '#0000ff' };

/** '#rrggbb' of a css colour, or null (none, url(), unknown). */
export function hexOf(c) {
  const s = String(c).trim().toLowerCase();
  if (NAMED[s]) return NAMED[s];
  let m = /^#([0-9a-f]{3})$/.exec(s);
  if (m) return '#' + [...m[1]].map((x) => x + x).join('');
  m = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/.exec(s);
  if (m) return '#' + m[1];
  m = /^rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(s);
  return m ? '#' + [m[1], m[2], m[3]].map((v) => (+v).toString(16)
    .padStart(2, '0')).join('') : null;
}

/** Every colour a master paints with: [{ hex, raw }]. */
export function coloursOf(svg) {
  const out = [];
  const re = /\s(fill|stroke|stop-color|color)="([^"]*)"/g;
  for (const [, , raw] of svg.matchAll(re)) {
    const hex = hexOf(raw);
    if (hex) out.push({ hex, raw });
  }
  return out;
}

const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

function hsl([r, g, b]) {
  const x = [r, g, b].map((v) => v / 255);
  const mx = Math.max(...x), mn = Math.min(...x), l = (mx + mn) / 2;
  const d = mx - mn;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === x[0] ? ((x[1] - x[2]) / d + 6) % 6
    : mx === x[1] ? (x[2] - x[0]) / d + 2 : (x[0] - x[1]) / d + 4;
  return { h: h * 60, s, l };
}

/** Items 58, 52: at most two colours (white and black count). */
export function paletteSizeFaults(svg) {
  const set = new Set(coloursOf(svg).map((c) => c.hex));
  return set.size > 2 ? [fault(58, 'too-many-colours', `${set.size} colours `
    + `(${[...set].join(' ')}); one dominant and one accent at most`)] : [];
}

/** Item 61: no alpha, so single-ink print and vinyl do not break. */
export function alphaFaults(svg) {
  const one = '(?!1(?:\\.0*)?")[^"]*"';
  const hit = new RegExp(`(?:fill|stroke|stop)-opacity="${one}|\\sopacity="${
    one}|rgba\\(|hsla\\(|="#[0-9a-f]{8}"`, 'i').test(svg);
  return hit ? [fault(61, 'alpha', 'a transparent fill, stroke or '
    + 'opacity in the master')] : [];
}

/** Items 62, 67: no neon that turns to mud in CMYK, no raw #ff0000 or
 * #00ff00 from the default picker. */
export function pickerFaults(svg) {
  const out = [];
  for (const { hex } of coloursOf(svg)) {
    if (hex === '#ff0000' || hex === '#00ff00') {
      out.push(fault(67, 'default-picker', `${hex} straight off the `
        + 'default colour picker'));
    }
    const { h, s, l } = hsl(rgbOf(hex));
    const hue = (h > 90 && h < 150) || (h > 165 && h < 200)
      || (h > 285 && h < 335);
    if (s > 0.95 && l > 0.45 && l < 0.62 && hue && hex !== '#00ff00') {
      out.push(fault(62, 'neon', `${hex} is a neon that shifts to mud `
        + 'in CMYK'));
    }
  }
  return [...new Set(out)];
}

const SIZE = 160;

/** Items 51, 130 (and 72): flattened to pure black, or to grey, the
 * mark must keep its inner structure: no two touching shapes may be
 * told apart by colour alone. A seam is a pair of neighbouring inked
 * pixels whose colours differ strongly. */
export async function monoFaults(svg) {
  const vb = viewBoxOf(svg);
  if (!vb) return [];
  const r = await render(svg, SIZE, Math.round(SIZE * vb.h / vb.w));
  const a = r.rgba, w = r.w;
  const ink = (i) => a[i * 4 + 3] >= 200;
  const grey = (i) => 0.2126 * a[i * 4] + 0.7152 * a[i * 4 + 1]
    + 0.0722 * a[i * 4 + 2];
  let seams = 0, lost = 0;
  for (let i = 0; i < a.length / 4 - 1; i++) {
    const j = i + 1;
    if (i % w === w - 1 || !ink(i) || !ink(j)) continue;
    let d = 0;
    for (let k = 0; k < 3; k++) d += Math.abs(a[i * 4 + k] - a[j * 4 + k]);
    if (d < 90) continue;
    seams++;
    if (Math.abs(grey(i) - grey(j)) < 30) lost++;
  }
  const out = [];
  if (seams > 12) out.push(fault(51, 'colour-only-seam', 'two touching '
    + 'shapes are told apart by colour alone: leave a cut (pure mono '
    + 'would merge them)'));
  if (seams > 12 && lost / seams > 0.5) out.push(fault(130, 'grey-merge',
    'the touching colours turn the same grey'));
  return out;
}

/** Item 51: a gradient must not carry the form. If more than a tenth
 * of the ink is near white (the light end of a gradient), the flat
 * black version has a different silhouette: the mark needs the
 * gradient to read. */
export async function gradientOnlyFaults(svg) {
  const vb = viewBoxOf(svg);
  if (!vb || !/<(?:linear|radial)Gradient\b/.test(svg)) return [];
  const r = await render(svg, SIZE, Math.round(SIZE * vb.h / vb.w));
  let ink = 0, pale = 0;
  for (let i = 0; i < r.rgba.length; i += 4) {
    if (r.rgba[i + 3] < 128) continue;
    ink++;
    if (Math.min(r.rgba[i], r.rgba[i + 1], r.rgba[i + 2]) > 225) pale++;
  }
  return ink && pale / ink > 0.1 ? [fault(51, 'gradient-only', 'the mark '
    + 'needs its gradient: the flat mono silhouette differs')] : [];
}

const close = (a, b, t) => Math.abs(a - b) <= t;

function cmykOf([r, g, b]) {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k >= 1) return [0, 0, 0, 100];
  return [...[r, g, b].map((v) => (1 - v / 255 - k) / (1 - k) * 100), k * 100]
    .map((v) => Math.round(v));
}

/** Item 74: HEX, RGB, CMYK and Pantone written for every colour of
 * the master, and the four agree. `palette`: [{ hex, rgb, cmyk,
 * pantone }]. CMYK is read back with a 6 point tolerance. */
export function paletteSpecFaults(svg, palette) {
  const out = [];
  const list = Array.isArray(palette) ? palette : [];
  const have = new Map(list.map((p) => [String(p.hex).toLowerCase(), p]));
  for (const { hex } of coloursOf(svg)) {
    const p = have.get(hex);
    if (!p) { out.push(fault(74, 'unspecified', `${hex} has no palette `
      + 'row')); continue; }
    const rgb = rgbOf(hex);
    if (!Array.isArray(p.rgb) || !p.rgb.every((v, i) => v === rgb[i])) {
      out.push(fault(74, 'rgb', `${hex}: RGB missing or not ${rgb}`));
    }
    const c = cmykOf(rgb);
    if (!Array.isArray(p.cmyk) || p.cmyk.length !== 4
      || !p.cmyk.every((v, i) => close(v, c[i], 6))) {
      out.push(fault(74, 'cmyk', `${hex}: CMYK missing or not near ${c}`));
    }
    if (!/^(pantone|pms)\s+\S/i.test(String(p.pantone ?? ''))) {
      out.push(fault(74, 'pantone', `${hex}: no Pantone reference`));
    }
  }
  return out;
}

/** Every colour fault of a master and its palette. */
export async function colourFaults(svg, palette) {
  return [...paletteSizeFaults(svg), ...alphaFaults(svg),
    ...pickerFaults(svg), ...await monoFaults(svg),
    ...await gradientOnlyFaults(svg), ...paletteSpecFaults(svg, palette)];
}
