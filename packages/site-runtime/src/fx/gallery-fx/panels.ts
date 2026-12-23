// Panels: a row of headings that open one panel at a time (or several).
// The open panel grows (flex-grow) and the others shrink. On a phone
// the same panels stack and open downward. Each heading is a button
// with aria-expanded and aria-controls; arrows, Home and End move
// between headings. In right-to-left the left and right arrows swap.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import { markReady, reserve, unmark } from "./reserve";

export interface PanelsOptions { single?: boolean; initial?: number;
  grow?: number }
export interface Panels { toggle: (i: number) => void;
  openIndexes: () => number[]; dispose: () => void }

/** The heading to focus after a key, or -1 when the key is not ours. */
export function nextHead(key: string, i: number, n: number, rtl: boolean,
  horizontal: boolean): number {
  const fwd = horizontal ? (rtl ? "ArrowLeft" : "ArrowRight") : "ArrowDown";
  const back = horizontal ? (rtl ? "ArrowRight" : "ArrowLeft") : "ArrowUp";
  if (key === fwd) return (i + 1) % n;
  if (key === back) return (i - 1 + n) % n;
  if (key === "Home") return 0;
  if (key === "End") return n - 1;
  return -1;
}

export function mountPanels(root: HTMLElement, env: { reducedMotion: boolean },
  o: PanelsOptions = {}): Panels {
  const panels = Array.from(root.querySelectorAll<HTMLElement>(".fx-panel"));
  const heads = panels.map((p) => p.querySelector("button") as HTMLElement);
  const bodies = panels.map((p) => p.querySelector(".fx-body") as HTMLElement);
  const single = o.single ?? true, grow = o.grow ?? 4;
  const open = new Set<number>();
  root.style.display = "flex";
  panels.forEach((p, i) => {
    const id = `fx-body-${Math.random().toString(36).slice(2, 8)}`;
    bodies[i]!.id = id; bodies[i]!.setAttribute("role", "region");
    heads[i]!.setAttribute("aria-controls", id);
    bodies[i]!.setAttribute("aria-labelledby", heads[i]!.id ||
      (heads[i]!.id = `${id}-h`));
    p.style.minWidth = "0";
    p.style.transition = "none";
  });
  // Motion starts after the first paint, so the page never slides on load.
  const arm = nextFrame(() => nextFrame(() =>
    panels.forEach((p) => {
      p.style.transition = env.reducedMotion ? "none" : "flex-grow 360ms ease";
    })));
  const paint = () => panels.forEach((p, i) => {
    const on = open.has(i);
    heads[i]!.setAttribute("aria-expanded", String(on));
    // hidden alone loses to a page rule such as display:grid
    bodies[i]!.hidden = !on;
    bodies[i]!.style.display = on ? "" : "none";
    p.style.flexGrow = on ? String(grow) : "1";
    p.dataset.open = String(on);
  });
  const toggle = (i: number) => {
    if (!panels[i]) return;   // not a panel of this row
    if (open.has(i)) { if (!single) open.delete(i); }
    else { if (single) open.clear(); open.add(i); }
    paint();
  };
  const horizontal = () =>
    getComputedStyle(root).flexDirection.startsWith("row");
  const onKey = (e: KeyboardEvent) => {
    const i = heads.indexOf(e.target as HTMLElement);
    if (i < 0) return;
    const rtl = getComputedStyle(root).direction === "rtl";
    const j = nextHead(e.key, i, heads.length, rtl, horizontal());
    if (j >= 0) { e.preventDefault(); heads[j]!.focus(); }
  };
  const clicks = heads.map((h, i) => {
    const f = () => toggle(i); h.addEventListener("click", f); return f;
  });
  root.addEventListener("keydown", onKey);
  const unreserve = reserve(root);
  toggle(o.initial ?? 0);
  markReady(root);
  return { toggle, openIndexes: () => [...open].sort(),
    dispose() {
      stopFrame(arm); unmark(root); unreserve();
      panels.forEach((p, i) => {   // the page as it is without script
        bodies[i]!.hidden = false; bodies[i]!.style.display = "";
        p.style.flexGrow = ""; delete p.dataset.open;
        p.style.minWidth = ""; p.style.transition = "";
      });
      root.style.display = "";
      root.removeEventListener("keydown", onKey);
      heads.forEach((h, i) => h.removeEventListener("click", clicks[i]!));
    } };
}
