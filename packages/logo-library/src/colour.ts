// Colour helpers: hex to hue and back, and the shades the library
// derives from a mark's colour.
const h2 = (n: number): string => Math.round(Math.max(0, Math.min(1, n))
  * 255).toString(16).padStart(2, "0");

export function hexToHsl(hex: string): [number, number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)
    / 255) as [number, number, number];
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  const l = (mx + mn) / 2;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2
    : (r - g) / d + 4;
  return [h * 60, s, l];
}

export function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0]
    : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c]
      : [c, 0, x];
  return `#${h2(r + m)}${h2(g + m)}${h2(b + m)}`;
}

/** The same hue, deeper and quieter: for a name beside a mark. */
export function deepShade(hex: string, lightness = 0.11): string {
  const [h, s] = hexToHsl(hex);
  return hslToHex(h, Math.min(0.5, s * 0.7), lightness);
}

/** The same colour a little lighter and a little deeper, for the soft
 * finish: light falls from the top left. */
export function softStops(hex: string): [string, string, string] {
  const [h, s, l] = hexToHsl(hex);
  const lift = Math.min(0.96, l + 0.08), sink = Math.max(0.04, l - 0.1);
  return [hslToHex((h + 354) % 360, Math.min(1, s * 0.95), lift), hex,
    hslToHex((h + 6) % 360, Math.min(1, s * 1.05), sink)];
}

/** The colour moved `dl` in lightness (and `ds` in saturation). */
export function shift(hex: string, dl: number, ds = 0): string {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h, Math.max(0, Math.min(1, s + ds)),
    Math.max(0, Math.min(1, l + dl)));
}

/** True when white lettering reads better on this colour than black. */
export function isDark(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as
    [number, number, number];
  return (0.299 * r + 0.587 * g + 0.114 * b) < 150;
}
