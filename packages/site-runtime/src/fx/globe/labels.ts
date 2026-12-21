// Where each pin's name goes. Pins in one emirate sit a few pixels
// apart, so a name is tried above, to the side and below, then farther
// out on a leader line, and takes the first spot that overlaps no name,
// no pin and no edge. The same placer serves the canvas and the SVG.
export interface LabelIn { id: string; x: number; y: number; text: string }
export interface Box { x0: number; y0: number; x1: number; y1: number }
export interface LabelOut {
  id: string; text: string; x: number; y: number; px: number; py: number;
  anchor: "start" | "middle" | "end"; leader: boolean; box: Box;
  clear: boolean;
}
export interface PlaceOptions {
  size: number; w: number; h: number; pinRadius: number;
}

const RINGS = [14, 30, 48];
// Dx, dy in units of the ring, and which end of the text sits there.
const WAYS: [number, number, LabelOut["anchor"]][] = [
  [0, -1, "middle"], [1, 0, "start"], [-1, 0, "end"], [0, 1, "middle"],
  [0.8, -0.8, "start"], [-0.8, -0.8, "end"], [0.8, 0.8, "start"],
  [-0.8, 0.8, "end"],
];

const hit = (a: Box, b: Box): boolean =>
  a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** The width a name takes, near enough for both scripts. */
export const textWidth = (text: string, size: number): number =>
  [...text].length * size * 0.6;

function boxOf(x: number, y: number, a: LabelOut["anchor"], w: number,
  size: number): Box {
  const x0 = a === "middle" ? x - w / 2 : a === "start" ? x : x - w;
  return { x0, x1: x0 + w, y0: y - size * 0.9, y1: y + size * 0.3 };
}

const inside = (b: Box, o: PlaceOptions): boolean =>
  b.x0 >= 2 && b.y0 >= 2 && b.x1 <= o.w - 2 && b.y1 <= o.h - 2;

/** Names for pins, in the order given; earlier names get first pick. */
export function placeLabels(items: readonly LabelIn[], o: PlaceOptions):
  LabelOut[] {
  const pins: Box[] = items.map((q) => ({ x0: q.x - o.pinRadius - 2,
    x1: q.x + o.pinRadius + 2, y0: q.y - o.pinRadius - 2,
    y1: q.y + o.pinRadius + 2 }));
  const placed: LabelOut[] = [];
  for (const q of items) {
    const w = textWidth(q.text, o.size);
    let pick: LabelOut | null = null;
    for (const r of RINGS) {
      for (const [dx, dy, a] of WAYS) {
        const [x, y] = [q.x + dx * r, q.y + dy * r + (dy > 0 ? o.size : 0)
          + (dy === 0 ? o.size * 0.35 : 0)];
        const box = boxOf(x, y, a, w, o.size);
        const free = inside(box, o) && !pins.some((p) => hit(p, box))
          && !placed.some((l) => hit(l.box, box));
        const out: LabelOut = { id: q.id, text: q.text, x, y, px: q.x,
          py: q.y, anchor: a, leader: r > RINGS[0]!, box, clear: free };
        if (!pick && inside(box, o)) pick = out;
        if (free) { pick = out; break; }
      }
      if (pick?.clear) break;
    }
    placed.push(pick ?? { id: q.id, text: q.text, x: q.x, y: q.y - 12,
      px: q.x, py: q.y, anchor: "middle", leader: false, clear: false,
      box: boxOf(q.x, q.y - 12, "middle", w, o.size) });
  }
  return placed;
}
