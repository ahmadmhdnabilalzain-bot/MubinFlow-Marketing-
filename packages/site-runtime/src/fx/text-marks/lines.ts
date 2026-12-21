// Line geometry for marks. A phrase that wraps has one box per line
// fragment, never one box over the whole block. The functions here are
// pure so they can be checked without a browser.
export interface Box {
  left: number; top: number; right: number; bottom: number;
}

const wide = (b: Box): number => b.right - b.left;
const tall = (b: Box): number => b.bottom - b.top;

// Share of the shorter box that the two boxes overlap vertically.
function sameLine(a: Box, b: Box): boolean {
  const over = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return over > 0.5 * Math.min(tall(a), tall(b));
}

const join = (a: Box, b: Box): Box => ({
  left: Math.min(a.left, b.left), top: Math.min(a.top, b.top),
  right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom),
});

// A DOMRect keeps its numbers on the prototype, so a spread loses them.
const plain = (r: Box): Box =>
  ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });

// Rects of one range -> one box per visual line, top to bottom. Empty
// slivers are dropped and boxes on the same line are joined.
export function mergeLineRects(rects: Box[]): Box[] {
  const lines: Box[] = [];
  const sorted = rects.map(plain).filter((r) => wide(r) >= 0.5 && tall(r) > 0)
    .sort((a, b) => a.top - b.top || a.left - b.left);
  for (const r of sorted) {
    const at = lines.findIndex((l) => sameLine(l, r));
    if (at < 0) lines.push({ ...r });
    else lines[at] = join(lines[at]!, r);
  }
  return lines.sort((a, b) => a.top - b.top);
}

export type Edge = "left" | "right";

// The edge a mark grows from: where reading starts. Right to left text
// starts on the right, so a sweep never runs against the reading.
export const startEdge = (dir: string): Edge =>
  dir === "rtl" ? "right" : "left";
