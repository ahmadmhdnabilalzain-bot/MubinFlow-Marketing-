// Hex colours into 0 to 1 channels; the only colour forms the stack
// takes, so the shader path and the still fallback agree.

export type Rgba = [number, number, number, number];

const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** "#rgb", "#rgba", "#rrggbb", "#rrggbbaa" or "transparent". */
export function parseColour(s: string): Rgba | null {
  if (s === "transparent") return [0, 0, 0, 0];
  const m = HEX.exec(s);
  if (!m) return null;
  let h = m[1]!;
  if (h.length <= 4) h = [...h].map((c) => c + c).join("");
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16) / 255;
  return [n(0), n(2), n(4), h.length === 8 ? n(6) : 1];
}
