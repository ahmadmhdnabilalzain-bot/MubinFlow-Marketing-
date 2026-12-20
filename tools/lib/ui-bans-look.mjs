// Colour, surface and artwork detectors (4sd, 4sf, 4sh 41-44).
import {
  inVoidBand, isDark, isPureBlack, parseColors, toHsl,
} from './ui-bans-color.mjs';
import { balanced, declarations, lineIndex } from './ui-bans-css.mjs';

const BG = new Set(['background', 'background-color', 'background-image']);
const SHADOW = new Set(['box-shadow', 'text-shadow', 'filter']);
const SVG_TAG = /<svg\b[^>]*>/gi;
const attr = (tag, name) =>
  new RegExp(`\\b${name}\\s*=\\s*(?:\\{?["']?)([\\d.]+)`, 'i').exec(tag)?.[1];

// 4sf: any <svg> larger than 28 px is hand-drawn art, not a UI icon.
export function svgArt({ text, ext }) {
  const at = lineIndex(text);
  const out = [];
  for (const m of text.matchAll(SVG_TAG)) {
    const w = +attr(m[0], 'width') || 0;
    const h = +attr(m[0], 'height') || 0;
    const vb = /viewBox\s*=\s*["']\s*[\d.-]+[\s,]+[\d.-]+[\s,]+([\d.]+)/i
      .exec(m[0]);
    const sized = w || h;
    const box = vb ? +vb[1] : 0;
    const sizedBox = sized ? Math.max(w, h) : (/class|style/i.test(m[0])
      ? 0 : box);
    if (sizedBox > 28) {
      out.push({ line: at(m.index), why: `<svg> of ${sizedBox} px (4sf)` });
    }
  }
  return out;
}

function firstColour(value) {
  return parseColors(value)[0];
}

// 4sh 44, 4sf: pure #000000 and off-band voids as a background.
export function pureBlack({ text }) {
  const out = [];
  for (const d of declarations(text, BG)) {
    const c = firstColour(d.value);
    const word = /^\s*black\b/i.test(d.value);
    if ((c && isPureBlack(c) && c.a > 0.9) || word) {
      out.push({ line: d.line, why: 'pure black background (#000)' });
    }
  }
  return out;
}

export function offBandVoid({ text }) {
  const out = [];
  for (const d of declarations(text, BG)) {
    const c = firstColour(d.value);
    if (c && c.a > 0.9 && !isPureBlack(c) && isDark(c) && !inVoidBand(c)) {
      out.push({ line: d.line,
        why: 'dark void outside #070709-#0D0D11; use #08080A' });
    }
  }
  return out;
}

const hueBin = (h) => Math.floor(h / 60) % 6;
function gradientVerdict(body) {
  const hs = parseColors(body).map(toHsl)
    .filter((c) => c.s > 0.45 && c.l > 0.15 && c.l < 0.92);
  const purple = hs.some((c) => c.h >= 255 && c.h <= 300);
  const cyan = hs.some((c) => c.h >= 165 && c.h <= 200);
  const bins = new Set(hs.map((c) => hueBin(c.h)));
  if (purple && cyan) return 'purple-to-cyan gradient';
  if (bins.size >= 4) return 'rainbow gradient';
  return '';
}

const TW_PURPLE = /\b(?:from|via|to)-(?:purple|violet|fuchsia|indigo)/;
const TW_CYAN = /\b(?:from|via|to)-(?:cyan|sky|teal)/;
const TW_ANY = /\b(?:from|via|to)-(red|orange|yellow|green|blue|pink)-/g;

// 4sh 41: purple-to-cyan and rainbow gradients, in CSS and Tailwind.
export function neonGradient({ text }) {
  const at = lineIndex(text);
  const out = [];
  for (const m of text.matchAll(/(?:linear|radial|conic)-gradient\(/g)) {
    const why = gradientVerdict(balanced(text, m.index + m[0].length - 1));
    if (why) out.push({ line: at(m.index), why: why + ' (4sh 41)' });
  }
  text.split('\n').forEach((l, i) => {
    const hues = new Set([...l.matchAll(TW_ANY)].map((x) => x[1]));
    if (TW_PURPLE.test(l) && TW_CYAN.test(l)) {
      out.push({ line: i + 1, why: 'purple-to-cyan gradient (4sh 41)' });
    } else if (hues.size >= 4) {
      out.push({ line: i + 1, why: 'rainbow gradient (4sh 41)' });
    }
  });
  return out;
}

// 4sh 41, 42: coloured neon glows and heavy black drop shadows.
export function neonGlow({ text }) {
  const out = [];
  for (const d of declarations(text, SHADOW)) {
    if (d.prop === 'filter' && !/drop-shadow/.test(d.value)) continue;
    const blur = Math.max(0, ...[...d.value.matchAll(/(\d+(?:\.\d+)?)px/g)]
      .map((x) => +x[1]));
    for (const c of parseColors(d.value)) {
      const { s, l } = toHsl(c);
      if (blur >= 12 && c.a >= 0.25 && s > 0.65 && l > 0.35 && l < 0.8) {
        out.push({ line: d.line, why: 'neon glow (coloured, blur '
          + `${blur}px)` });
        break;
      }
    }
  }
  return out;
}
