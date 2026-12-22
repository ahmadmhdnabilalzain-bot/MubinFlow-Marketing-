// The element that carries over a carousel: the walk. One accent line
// leaves each frame at the height it enters the next, winds less on every
// frame and comes to rest in a chair on the last. Drawn by code from the
// frame's place in the set, so the edges always meet.

/** Nothing of the frame's words or screens reaches below this. */
export const threadTop = (height: number) => height - 172;
const mid = (height: number) => height - 148;
const W = 1080, REACH = 22, REST = 800;

/** How far the line still wanders on frame `at` of `of`: none at the end. */
const wander = (at: number, of: number) =>
  REACH * Math.max(0, 1 - at / Math.max(1, of - 2));

/** Waves of one period each, level at both edges of the frame. */
function walk(y: number, reach: number, from: number, to: number,
  waves: number): string {
  const step = (to - from) / waves;
  let d = `M ${from} ${y}`;
  for (let i = 0; i < waves; i++) {
    const x = from + i * step;
    d += ` C ${x + step * 0.25} ${y - reach}, ${x + step * 0.25} ${
      y - reach}, ${x + step * 0.5} ${y} S ${x + step * 0.75} ${
      y + reach}, ${x + step} ${y}`;
  }
  return d;
}

// an office chair from the side, its wheels on the line
const chair = (x: number, y: number, c: string) => `<g fill="none" `
  + `stroke="${c}" stroke-width="7" stroke-linecap="round" `
  + `stroke-linejoin="round" transform="translate(${x} ${y})">`
  + '<path d="M 14 -96 C 8 -78 10 -64 16 -48 L 66 -48"/>'
  + '<path d="M 42 -48 V -18"/><path d="M 16 -6 Q 42 -26 68 -6"/>'
  + `<circle cx="16" cy="-2" r="2"/><circle cx="68" cy="-2" r="2"/></g>`;

/** The line on one frame; in Arabic it runs the other way. */
export function threadHtml(t: { at: number; of: number } | undefined,
  height: number, accent: string, rtl: boolean): string {
  if (!t) return "";
  const y = mid(height), last = t.at === t.of - 1;
  const reach = wander(t.at, t.of);
  const from = t.at ? 0 : 72;
  const d = last ? `M 0 ${y} L ${REST} ${y}`
    : walk(y, reach, from, W, Math.max(1, Math.round(reach / 7)));
  // the walk starts at a point on the cover
  const start = t.at ? "" : `<circle cx="${from}" cy="${y}" r="11" `
    + `fill="${accent}"/>`;
  return `<svg class="thread" width="${W}" height="${height}" style="`
    + `position:absolute;left:0;top:0;${rtl ? "transform:scaleX(-1)" : ""}">`
    + `<path d="${d}" fill="none" stroke="${accent}" stroke-width="7" `
    + `stroke-linecap="round"/>${start}${last ? chair(REST - 40, y, accent)
      : ""}</svg>`;
}
