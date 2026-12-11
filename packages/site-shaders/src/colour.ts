// Brand colours in, shader colours out: hex strings from the brand kit
// become linear-free 0..1 triples a fragment shader can read.
export type Rgb01 = [number, number, number];

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function parseHex(input: string): Rgb01 {
  const m = HEX.exec(input.trim());
  if (!m) throw new Error(`not a hex colour: ${input}`);
  let h = m[1] as string;
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(
    (v) => Math.round((v / 255) * 1e4) / 1e4) as Rgb01;
}

export function toHex(c: Rgb01): string {
  return "#" + c.map((v) => Math.round(v * 255).toString(16)
    .padStart(2, "0")).join("");
}

// Two to six colours; a single colour is paired with its own tint so a
// gradient never collapses to a flat fill.
export function palette(hexes: readonly string[]): Rgb01[] {
  if (hexes.length < 1) throw new Error("at least one colour needed");
  const cols = hexes.slice(0, 6).map(parseHex);
  if (cols.length === 1) {
    const [r, g, b] = cols[0] as Rgb01;
    cols.push([r + (1 - r) * 0.35, g + (1 - g) * 0.35,
      b + (1 - b) * 0.35]);
  }
  return cols;
}
