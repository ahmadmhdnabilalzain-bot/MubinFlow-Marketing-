// WCAG relative luminance and contrast, for hex colours.
const channel = (v: number) => (v <= 0.03928 ? v / 12.92
  : ((v + 0.055) / 1.055) ** 2.4);

export function luminance(hex: string): number {
  const at = (i: number) => channel(parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * at(1) + 0.7152 * at(3) + 0.0722 * at(5);
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as
    [number, number];
  return (hi + 0.05) / (lo + 0.05);
}
