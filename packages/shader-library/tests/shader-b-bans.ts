// The one colour ban a shader palette can break: saturated electric
// purple or pink set against electric cyan ("AI cyberpunk" neon).

const hsv = (hex: string): [number, number, number] => {
  const [r, g, b] = [1, 3, 5].map((i) =>
    parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
  const v = Math.max(r, g, b), d = v - Math.min(r, g, b);
  if (d === 0) return [0, 0, v];
  const h = v === r ? (g - b) / d : v === g ? (b - r) / d + 2
    : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, d / v, v];
};

const electric = (hex: string, from: number, to: number): boolean => {
  const [h, s, v] = hsv(hex);
  return s > 0.75 && v > 0.8 && h >= from && h <= to;
};

export const neonFaults = (id: string,
  colours: readonly string[]): string[] =>
  colours.some((c) => electric(c, 255, 340))
    && colours.some((c) => electric(c, 165, 200))
    ? [`${id}: electric purple with cyan`] : [];
