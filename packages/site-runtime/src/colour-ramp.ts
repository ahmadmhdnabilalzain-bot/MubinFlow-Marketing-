// Small colour helpers for the token set. Contrast comes from brand-kit.
import { contrast, hexToRgb, normHex, rgbToHex } from
  "../../brand-kit/src/colour";

export { contrast, normHex };
export type Hsl = [number, number, number];

export function hexToHsl(hex: string): Hsl {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255) as
    [number, number, number];
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const l = (mx + mn) / 2, d = mx - mn;
  if (d === 0) return [0, 0, l * 100];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (mx === r) h = ((g - b) / d + 6) % 6;
  else if (mx === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s * 100, l * 100];
}

export function hslToHex([h, s, l]: Hsl): string {
  const sat = Math.min(100, Math.max(0, s)) / 100;
  const lig = Math.min(100, Math.max(0, l)) / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) =>
    lig - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex([f(0) * 255, f(8) * 255, f(4) * 255]);
}

export const STEPS: readonly number[] = [
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
];
const LIGHTNESS = [97, 93, 85, 74, 62, 50, 42, 34, 26, 18, 11];

// Eleven steps in the hue of `hex`, light to dark. Saturation is
// eased at the ends so the extremes stay quiet.
export function ramp(hex: string, satScale = 1): Record<number, string> {
  const [h, s] = hexToHsl(hex);
  const out: Record<number, string> = {};
  STEPS.forEach((step, i) => {
    const l = LIGHTNESS[i]!;
    const ease = l > 90 || l < 14 ? 0.55 : 1;
    out[step] = hslToHex([h, Math.min(100, s * satScale * ease), l]);
  });
  return out;
}

export const WHITE = "#FFFFFF";
export const INK = "#0B0B0F";

// White or near-black ink, whichever reads better on `bg`.
export function onColour(bg: string): string {
  return contrast(WHITE, bg) >= contrast(INK, bg) ? WHITE : INK;
}

// First ramp step, walking in `dir`, that reaches `min` against `bg`.
export function firstPassing(
  r: Record<number, string>, bg: string, min: number, order: number[],
): string | undefined {
  return order.map((s) => r[s]!).find((c) => contrast(c, bg) >= min);
}
