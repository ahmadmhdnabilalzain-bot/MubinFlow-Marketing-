// The measuring pass over laid-out text: what a person would call
// words cut, words colliding, type too small, a ground too weak.
// Pure functions of the page's measurements, so they are testable
// without a browser. Each refusal names the box and the words.
import { contrastRatio, srgbToLinear } from './picturekit';
import type { TextBox, Word } from './layout-probe';

export interface LayoutRules {
  canvas: { width: number; height: number };
  safe: { top: number; bottom: number; left: number; right: number };
  /** Smallest text height in px on a 1080 px wide canvas. The
   * graphic designer's pack sets 24 for a phone screen. */
  minPx: number;
  /** Least contrast ratio of text colour to ground (4.5 to 1). */
  minContrast: number;
}

export const DEFAULT_RULES = { minPx: 24, minContrast: 4.5 } as const;

export interface Finding {
  where: string;
  message: string;
}

const EDGE = 1;
const OVERLAP = 1.5;

const label = (b: TextBox): string => {
  const t = b.text.length > 40 ? `${b.text.slice(0, 40)}...` : b.text;
  return `clip "${b.clip}" text "${t}" (box ${Math.round(b.x)},`
    + `${Math.round(b.y)} ${Math.round(b.w)}x${Math.round(b.h)})`;
};

const quote = (ws: Word[]): string =>
  ws.map((w) => `"${w.text}"`).join(', ');

/** Words of a box outside a rectangle. */
function outside(
  b: TextBox, l: number, t: number, r: number, bt: number,
): Word[] {
  return b.words.filter((w) => w.x < l - EDGE || w.y < t - EDGE
    || w.x + w.w > r + EDGE || w.y + w.h > bt + EDGE);
}

export function checkCut(b: TextBox, rules: LayoutRules): Finding[] {
  const { width: W, height: H } = rules.canvas;
  const s = rules.safe;
  const cut = outside(b, 0, 0, W, H);
  if (cut.length) {
    return [{ where: label(b), message: `words ${quote(cut)} are cut by `
      + `the frame (${W} x ${H})` }];
  }
  const out = outside(b, s.left, s.top, W - s.right, H - s.bottom);
  return out.length ? [{ where: label(b), message: `words ${quote(out)} `
    + `are outside the safe area (left ${s.left}, top ${s.top}, right `
    + `${s.right}, bottom ${s.bottom})` }] : [];
}

export function checkSize(b: TextBox, rules: LayoutRules): Finding[] {
  const need = rules.minPx * (rules.canvas.width / 1080);
  if (b.size + 0.01 >= need) return [];
  return [{ where: label(b), message: `text is ${b.size.toFixed(1)} px; `
    + `the smallest allowed here is ${need.toFixed(1)} px (${rules.minPx} `
    + 'px on a 1080 px canvas)' }];
}

const hit = (a: Word, b: Word): boolean =>
  Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > OVERLAP
  && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > OVERLAP;

/** Pairs of boxes whose words land on each other. Each pair once. */
export function checkOverlap(boxes: TextBox[]): Finding[] {
  const out: Finding[] = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i] as TextBox;
      const b = boxes[j] as TextBox;
      const wa = a.words.filter((x) => b.words.some((y) => hit(x, y)));
      if (!wa.length) continue;
      const wb = b.words.filter((y) => a.words.some((x) => hit(x, y)));
      out.push({ where: `${label(a)} and ${label(b)}`,
        message: `words ${quote(wa)} overlap words ${quote(wb)}` });
    }
  }
  return out;
}

const rgbOf = (css: string): [number, number, number] => {
  const [r = 0, g = 0, b = 0] = (css.match(/[\d.]+/g) ?? []).map(Number);
  return [r, g, b];
};

const lum = (r: number, g: number, b: number): number =>
  0.2126 * srgbToLinear(r / 255) + 0.7152 * srgbToLinear(g / 255)
  + 0.0722 * srgbToLinear(b / 255);

/** The ground behind a box: RGBA of the picture with the text hidden,
 * and how many picture pixels fall on one canvas pixel. */
export interface Ground {
  rgba: Uint8Array;
  width: number;
  height: number;
  scale: number;
}

/** Contrast ratio the weakest 5 per cent of the ground behind the
 * words reaches against the text colour. */
export function groundContrast(b: TextBox, g: Ground): number | null {
  const [r, gr, bl] = rgbOf(b.color);
  const text = lum(r, gr, bl);
  const ratios: number[] = [];
  for (const w of b.words) {
    const x0 = Math.max(0, Math.floor(w.x * g.scale));
    const x1 = Math.min(g.width, Math.ceil((w.x + w.w) * g.scale));
    const y0 = Math.max(0, Math.floor(w.y * g.scale));
    const y1 = Math.min(g.height, Math.ceil((w.y + w.h) * g.scale));
    for (let y = y0; y < y1; y += 2) {
      for (let x = x0; x < x1; x += 2) {
        const o = (y * g.width + x) * 4;
        ratios.push(contrastRatio(text, lum(g.rgba[o] ?? 0,
          g.rgba[o + 1] ?? 0, g.rgba[o + 2] ?? 0)));
      }
    }
  }
  if (!ratios.length) return null;
  ratios.sort((p, q) => p - q);
  return ratios[Math.floor(ratios.length * 0.05)] ?? null;
}

export function checkGround(
  b: TextBox, g: Ground, rules: LayoutRules,
): Finding[] {
  const c = groundContrast(b, g);
  if (c === null || c >= rules.minContrast) return [];
  return [{ where: label(b), message: `the ground behind the text `
    + `reaches only ${c.toFixed(2)} to 1 against its colour ${b.color} `
    + `at its rest frame; it needs ${rules.minContrast} to 1` }];
}
