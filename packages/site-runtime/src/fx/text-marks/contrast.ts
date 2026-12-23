// Contrast of a mark against the text it sits on. A highlight lies
// behind the text, so it is judged by the text over the mark; a line
// (underline, strike) is judged against the page it is drawn on.
export type Rgb = [number, number, number];
export type MarkKind = "highlight" | "underline" | "strike";

export function parseHex(hex: string): Rgb {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const lin = (v: number): number => {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = (c: Rgb): number =>
  0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);

export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

export function over(top: Rgb, alpha: number, base: Rgb): Rgb {
  const mix = (i: number): number =>
    Math.round(top[i]! * alpha + base[i]! * (1 - alpha));
  return [mix(0), mix(1), mix(2)];
}

export interface Palette { text: Rgb; bg: Rgb; mark: Rgb }
// 4.5 is the body-text floor; 3 is the floor for a drawn line.
export const FLOOR: Record<MarkKind, number> =
  { highlight: 4.5, underline: 3, strike: 3 };

// What a viewer actually compares for this kind of mark.
export function markContrast(p: Palette, kind: MarkKind,
  alpha = 1): number {
  if (kind === "highlight") {
    return contrastRatio(p.text, over(p.mark, alpha, p.bg));
  }
  return contrastRatio(over(p.mark, alpha, p.bg), p.bg);
}

// Highlight: thin the fill until the text reads. Lines: pull the colour
// toward the text colour until the line shows against the page.
export function legibleMark(p: Palette, kind: MarkKind,
  alpha = 1): { mark: Rgb; alpha: number; ratio: number } {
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
