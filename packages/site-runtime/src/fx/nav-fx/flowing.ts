// A full-width menu whose rows fill with a scrolling label when the
// pointer arrives, entering from the edge it came in by and leaving by
// the edge it goes out through. Reduced motion and coarse pointers get
// a still highlight with no marquee. Keyboard focus enters from the top.
import type { Env } from "../../capabilities";
import { ensureStyle, isRtl, itemsOf, wireKeys } from "./common";
import { watchMotion } from "../../interact/motion";

export type Edge = "top" | "bottom";
export type FlowMode = "flow" | "static";
export interface Flowing { mode: FlowMode; dispose: () => void }
export interface FlowingOptions { repeat?: number }

export const flowingMode = (env: Env): FlowMode =>
  env.reducedMotion || env.coarsePointer ? "static" : "flow";

// The row edge nearest the pointer.
export const entryEdge = (y: number,
  r: { top: number; height: number }): Edge =>
  y - r.top < r.height / 2 ? "top" : "bottom";

// Where the overlay waits, in percent of the row height.
export const edgeOffset = (e: Edge): number => e === "top" ? -101 : 101;

// A marquee runs against reading order: right to left in English,
// left to right in Arabic.
export const marqueeReverse = (rtl: boolean): boolean => rtl;

function overlay(row: HTMLElement, mode: FlowMode, repeat: number) {
  const doc = row.ownerDocument;
  const over = doc.createElement("div");
  over.className = "nf-flow-over";
  over.setAttribute("aria-hidden", "true");
  const track = doc.createElement("div");
  track.className = "nf-flow-track";
  const label = (row.textContent ?? "").trim();
  const img = row.getAttribute("data-flow-image");
  const copies = mode === "static" ? 1 : repeat * 2;
  const pad = row.ownerDocument.defaultView?.getComputedStyle(row);
  if (pad) over.style.paddingInlineStart = pad.paddingInlineStart;
  for (let i = 0; i < copies; i++) {
    const s = doc.createElement("span");
    s.textContent = label;
    track.appendChild(s);
    if (img) {
      const p = doc.createElement("img");
      p.src = img; p.alt = ""; p.style.height = "2.4em";
      track.appendChild(p);
    }
  }
  if (mode === "static") track.style.animation = "none";
  else if (marqueeReverse(isRtl(row))) {
    track.style.animationDirection = "reverse";
  }
  over.appendChild(track);
  row.appendChild(over);
  return over;
}

// One pending hide per overlay: a pointer that comes straight back
// must cancel it, or the highlight vanishes under the pointer.
const hides = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
function cancelHide(over: HTMLElement): void {
  clearTimeout(hides.get(over));
  hides.delete(over);
}

function slide(over: HTMLElement, mode: FlowMode, from: number, to: number,
  show: boolean): void {
  const moves = mode === "flow";
  cancelHide(over);
  over.style.transition = "none";
  if (show && moves) {
    over.style.transform = `translateY(${from}%)`;
    over.style.visibility = "visible";
    void over.offsetHeight;
  }
  over.style.transition = moves ?
    "transform 380ms cubic-bezier(.2,.8,.2,1)" : "none";
  over.style.transform = `translateY(${to}%)`;
  over.style.visibility = show || moves ? "visible" : "hidden";
  if (!show) {
    const hide = () => { over.style.visibility = "hidden"; };
    if (moves) hides.set(over, setTimeout(hide, 400)); else hide();
  }
}

function wireRow(row: HTMLElement, over: HTMLElement, mode: () => FlowMode,
  on: (t: HTMLElement, n: string, f: EventListener) => void): void {
  const go = (edge: Edge, show: boolean) => {
    row.setAttribute("data-flow-edge", edge);
    if (show) slide(over, mode(), edgeOffset(edge), 0, true);
    else slide(over, mode(), 0, edgeOffset(edge), false);
  };
  const edgeOf = (e: Event) => entryEdge((e as PointerEvent).clientY,
    row.getBoundingClientRect());
  on(row, "pointerenter", (e) => go(edgeOf(e), true));
  on(row, "pointerleave", (e) => go(edgeOf(e), false));
  on(row, "focus", () => go("top", true));
  on(row, "blur", () => go("top", false));
}

export function mountFlowing(root: HTMLElement, env: Env,
  o: FlowingOptions = {}): Flowing {
  ensureStyle(root.ownerDocument);
  const mode = flowingMode(env);
  const rows = itemsOf(root);
  const off: Array<() => void> = [wireKeys(root, rows, () => isRtl(root))];
  const on = (t: HTMLElement, n: string, f: EventListener) => {
    t.addEventListener(n, f);
    off.push(() => t.removeEventListener(n, f));
  };
  const parts = rows.map((row) => {
    row.classList.add("nf-flow-row");
    return overlay(row, mode, o.repeat ?? 2);
  });
  let now = mode;
  rows.forEach((row, i) => wireRow(row, parts[i]!, () => now, on));
  if (mode === "flow") {
    off.push(watchMotion(root.ownerDocument?.defaultView, (calm) => {
      now = calm ? "static" : "flow";
      for (const p of parts) {
        const track = p.firstElementChild as HTMLElement;
        track.style.animation = calm ? "none" : "";
        if (!calm && marqueeReverse(isRtl(root))) {
          track.style.animationDirection = "reverse";
        }
      }
    }));
  }
  return {
    mode,
    dispose() {
      off.forEach((f) => f());
      parts.forEach((p) => { cancelHide(p); p.remove(); });
      rows.forEach((r) => {
        r.classList.remove("nf-flow-row");
        r.removeAttribute("data-flow-edge");
      });
    },
  };
}
