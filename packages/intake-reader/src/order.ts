// Reading order for text taken from a PDF page. Items arrive with a
// position; they are grouped into lines by height and ordered along
// each line: left to right, or right to left where the line is mostly
// Arabic or Hebrew, so a right-to-left line reads in reading order.
export type Item = { str: string; x: number; y: number; w: number };

const RTL = /[֐-ࣿיִ-﷿ﹰ-﻿]/g;
const LETTER = /\p{L}/gu;

/** True when most letters of `s` are right-to-left. */
export function mostlyRtl(s: string): boolean {
  const r = s.match(RTL)?.length ?? 0;
  const all = s.match(LETTER)?.length ?? 0;
  return all > 0 && r * 2 > all;
}

/** Lines of text from positioned items, top to bottom. */
export function orderItems(items: Item[]): string[] {
  const live = items.filter((i) => i.str.trim() !== "");
  const sorted = [...live].sort((a, b) => b.y - a.y);
  const lines: Item[][] = [];
  for (const it of sorted) {
    const last = lines[lines.length - 1];
    const ref = last?.[0];
    if (last && ref && Math.abs(ref.y - it.y) <= 3) last.push(it);
    else lines.push([it]);
  }
  return lines.map((l) => {
    const flat = l.map((i) => i.str).join("");
    const rtl = mostlyRtl(flat);
    const o = [...l].sort((a, b) => rtl ? b.x - a.x : a.x - b.x);
    return o.map((i) => i.str.trim()).join(" ").replace(/\s+/g, " ")
      .trim();
  }).filter((l) => l !== "");
}
