// Masonry: items of unlike heights fill the shortest column. Heights
// come from each picture's width and height attributes, so the box is
// known before the picture loads and nothing moves when it does. The
// DOM order never changes (focus and reading order stay put); items
// only move by transform. Right-to-left puts the first column on the
// right.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import { markReady, reserve, unmark } from "./reserve";

export interface MasonryOptions {
  gap?: number;          // px between items
  minColumn?: number;    // narrowest column, px
  maxColumns?: number;
  extra?: number;        // px under each picture (caption strip)
}
export interface Placement {
  index: number; column: number; x: number; y: number; w: number; h: number;
}
export interface MasonryLayout { placements: Placement[]; height: number;
  columns: number }

export function columnCount(width: number, minColumn: number, gap: number,
  maxColumns = 6): number {
  const fit = Math.floor((width + gap) / (minColumn + gap));
  return Math.max(1, Math.min(maxColumns, fit));
}

/** ratios are height over width of each picture. */
export function layoutMasonry(ratios: number[], width: number,
  columns: number, gap: number, rtl: boolean, extra = 0): MasonryLayout {
  const w = (width - gap * (columns - 1)) / columns;
  const tops = new Array<number>(columns).fill(0);
  const placements = ratios.map((r, index) => {
    let column = 0;
    for (let c = 1; c < columns; c++) if (tops[c]! < tops[column]!) column = c;
    const h = w * r + extra, y = tops[column]!;
    tops[column] = y + h + gap;
    const slot = rtl ? columns - 1 - column : column;
    return { index, column, x: slot * (w + gap), y, w, h };
  });
  const height = Math.max(0, Math.max(...tops) - gap);
  return { placements, height, columns };
}

export function ratioOf(el: Element): number {
  const img = el.querySelector("img");
  const w = Number(img?.getAttribute("width"));
  const h = Number(img?.getAttribute("height"));
  if (w > 0 && h > 0) return h / w;
  const d = Number((el as HTMLElement).dataset.ratio);
  return d > 0 ? d : 1;
}

export interface Masonry {
  relayout: () => MasonryLayout; layout: () => MasonryLayout;
  dispose: () => void;
}

export function mountMasonry(root: HTMLElement, env: { reducedMotion: boolean },
  o: MasonryOptions = {}): Masonry {
  const gap = o.gap ?? 16, min = o.minColumn ?? 220, extra = o.extra ?? 0;
  const items = Array.from(root.children) as HTMLElement[];
  const ratios = items.map(ratioOf);
  const unreserve = reserve(root);
  root.style.position = "relative";
  let last: MasonryLayout = { placements: [], height: 0, columns: 0 };
  let first = true;
  const place = (): MasonryLayout => {
    const width = root.clientWidth;
    const rtl = getComputedStyle(root).direction === "rtl";
    const cols = columnCount(width, min, gap, o.maxColumns);
    last = layoutMasonry(ratios, width, cols, gap, rtl, extra);
    items.forEach((el, i) => apply(el, last.placements[i]!, first, env));
    root.style.height = `${last.height}px`;
    first = false;
    return last;
  };
  place();
  markReady(root);
  let frame = 0;
  const ro = new ResizeObserver(() => {
    stopFrame(frame);
    frame = nextFrame(place);
  });
  ro.observe(root);
  return { relayout: place, layout: () => last, dispose() {
    ro.disconnect(); stopFrame(frame);
    for (const el of items) {   // only what this mount set
      for (const k of APPLIED) el.style.removeProperty(k);
    }
    root.style.removeProperty("height");
    unmark(root); unreserve();
  } };
}

const APPLIED = ["position", "left", "top", "width", "height",
  "transition", "transform"];

function apply(el: HTMLElement, p: Placement, first: boolean,
  env: { reducedMotion: boolean }): void {
  const s = el.style;
  s.position = "absolute"; s.left = "0"; s.top = "0";
  s.width = `${p.w}px`; s.height = `${p.h}px`;
  s.transition = first || env.reducedMotion ? "none"
    : "transform 320ms cubic-bezier(.2,.7,.2,1)";
  s.transform = `translate(${p.x}px, ${p.y}px)`;
}
