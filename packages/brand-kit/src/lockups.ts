// Lockups are layouts: mark and wordmarks placed with clear space.
// Everything is in the mark grid's units; y runs down.
import { type Box, type Cmd, bbox, parsePath, place, union }
  from "./geometry";
import { shape } from "./fonts";
import { shapeToCmds } from "./shapes";
import { type Identity, type LockupName, isDrawn } from "./types";

export type Part = "mark" | "latin" | "arabic";
export type Item = { cmds: Cmd[]; colour: string; part: Part };

export type Lockup = {
  name: LockupName; width: number; height: number; items: Item[];
  x: number;          // the clear-space unit
  clear: number;      // clear space on every side
  padding: number;    // what the artboard really leaves
  content: Box;       // artwork box on the artboard
  boxes: Partial<Record<Part, Box>>;
};

export const clearUnit = (id: Identity) => id.clearSpace.unit * id.mark.grid;

function markItem(id: Identity): Item[] {
  return id.mark.shapes.map((s) => ({
    cmds: shapeToCmds(s), colour: s.fill, part: "mark" as const }));
}

type Line = { item: Item; box: Box; mid: number };

function line(id: Identity, which: "latin" | "arabic"): Line {
  const w = id.wordmark[which];
  if (!w) throw new Error(`the identity has no ${which} wordmark`);
  const cap = id.lockups.wordmarkHeight * id.mark.grid;
  const cmds = isDrawn(w) ?
    place(parsePath(w.d), cap / (w.baseline - w.capTop), 0,
      -w.baseline * cap / (w.baseline - w.capTop)) :
    (() => { const s = shape(w.font, w.text);
      return place(s.cmds, cap / s.capHeight, 0, 0); })();
  const box = bbox(cmds);
  const mid = which === "latin" ? -cap / 2 : (box.y0 + box.y1) / 2;
  return { item: { cmds, colour: w.colour, part: which }, box, mid };
}

const move = (it: Item, dx: number, dy: number): Item =>
  ({ ...it, cmds: place(it.cmds, 1, dx, dy) });

// Put a line so its ink starts or ends at x and its middle is at cy.
const atLeft = (l: Line, x: number, cy: number) =>
  move(l.item, x - l.box.x0, cy - l.mid);
const atRight = (l: Line, x: number, cy: number) =>
  move(l.item, x - l.box.x1, cy - l.mid);

function finish(id: Identity, name: LockupName, items: Item[]): Lockup {
  const x = clearUnit(id);
  const padding = (id.lockups.padding ?? id.clearSpace.multiple) * x;
  const all = union(items.map((i) => bbox(i.cmds)));
  const dx = padding - all.x0, dy = padding - all.y0;
  const moved = items.map((i) => move(i, dx, dy));
  const boxes: Lockup["boxes"] = {};
  for (const part of ["mark", "latin", "arabic"] as const) {
    const bs = moved.filter((i) => i.part === part)
      .map((i) => bbox(i.cmds));
    if (bs.length) boxes[part] = union(bs);
  }
  const content = union(Object.values(boxes));
  return { name, items: moved, x, padding, content, boxes,
    clear: id.clearSpace.multiple * x,
    width: content.x1 + padding, height: content.y1 + padding };
}

function horizontal(id: Identity, rtl: boolean): Item[] {
  const g = id.mark.grid, gap = id.lockups.gap * clearUnit(id);
  const l = line(id, rtl ? "arabic" : "latin");
  const w = l.box.x1 - l.box.x0;
  const mark = markItem(id);
  if (!rtl) {
    return [...mark, atLeft(l, g + gap, g / 2)];
  }
  const m = mark.map((i) => move(i, w + gap, 0));
  return [...m, atLeft(l, 0, g / 2)];
}

function stacked(id: Identity): Item[] {
  const g = id.mark.grid, gap = id.lockups.gap * clearUnit(id);
  const l = line(id, "latin");
  const w = l.box.x1 - l.box.x0;
  const cap = id.lockups.wordmarkHeight * g;
  const mark = markItem(id).map((i) => move(i, (w - g) / 2, 0));
  return [...mark, atLeft(l, 0, g + gap + cap / 2)];
}

function bilingual(id: Identity): Item[] {
  const g = id.mark.grid, gap = id.lockups.gap * clearUnit(id);
  const la = line(id, "latin"), ar = line(id, "arabic");
  const wl = la.box.x1 - la.box.x0, wa = ar.box.x1 - ar.box.x0;
  const cap = id.lockups.wordmarkHeight * g;
  const aH = ar.box.y1 - ar.box.y0;
  const blockW = Math.max(wl, wa), blockH = cap + gap + aH;
  const x0 = g + gap, top = (g - blockH) / 2;
  const out = markItem(id).map((i) => move(i, 0, Math.min(0, top) * -1));
  const dy = Math.min(0, top) * -1;
  const lat = atLeft(la, x0, top + cap / 2 + dy);
  const arCy = top + cap + gap + aH / 2 + dy;
  return [...out, lat, atRight(ar, x0 + blockW, arCy)];
}

export function layout(id: Identity, name: LockupName): Lockup {
  const items = name === "mark" ? markItem(id)
    : name === "horizontal" ? horizontal(id, false)
    : name === "arabic" ? horizontal(id, true)
    : name === "stacked" ? stacked(id) : bilingual(id);
  return finish(id, name, items);
}

export function lockupNames(id: Identity): LockupName[] {
  const n: LockupName[] = ["mark", "horizontal", "stacked"];
  if (id.wordmark.arabic) n.push("arabic", "bilingual");
  return n;
}
