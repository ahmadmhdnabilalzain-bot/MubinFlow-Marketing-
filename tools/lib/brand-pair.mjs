// A brand with one colour has no ink or ground of its own, so no text
// pair could meet contrast. Both are derived from that colour: a near
// black and a near white of the same hue. Hex without '#'; a leaf.
const channels = (hex) => [0, 2, 4].map((i) =>
  parseInt(hex.slice(i, i + 2), 16));
const toward = (hex, end, t) => channels(hex).map((v) =>
  Math.round(v + (end - v) * t).toString(16).padStart(2, '0'))
  .join('').toUpperCase();

/** The colours a design may name: the kept ones and, for a brand of one
 * colour, its ink and ground. */
export function withInkAndGround(kept) {
  if (kept.length !== 1) return kept;
  return [...kept, toward(kept[0], 0, 0.85), toward(kept[0], 255, 0.93)];
}
