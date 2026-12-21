// The back of a peeling sticker. The old flap was a beige gradient; a
// flat beige card is on the ban list (4se E), so the back is one colour
// the order names (a cool grey by default), and a beige one is refused.
export const DEFAULT_FLAP = "#e6e6e6";

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Hue (degrees), saturation and lightness (0..1) of a #rrggbb colour. */
export function hslOf(hex: string): { h: number; s: number; l: number } {
  const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = n as [number, number, number];
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo;
  const l = (hi + lo) / 2;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = hi === r ? ((g - b) / d + (g < b ? 6 : 0)) * 60
    : hi === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
  return { h, s, l };
}

/** Beige and cream: a warm hue, soft saturation, light. */
export function isBeige(hex: string): boolean {
  if (!HEX.test(hex)) return false;
  const { h, s, l } = hslOf(hex);
  return h >= 25 && h <= 60 && s >= 0.08 && s <= 0.6 && l >= 0.55
    && l <= 0.97;
}

/** The colour to use: the one asked for, or the default when it is not
 * a #rrggbb colour or is beige. */
export const flapColour = (c: string | undefined): string =>
  c && HEX.test(c) && !isBeige(c) ? c : DEFAULT_FLAP;

/** The flap's css: the one colour, a soft light-to-dark wash over it. */
export const flapCss = (colour: string): string =>
  `position:absolute;inset:0;background:` +
  `linear-gradient(105deg,rgba(255,255,255,.25),rgba(255,255,255,0) 60%,` +
  `rgba(0,0,0,.1)),${colour};` +
  `filter:drop-shadow(0 2px 3px rgba(0,0,0,.25));`;
