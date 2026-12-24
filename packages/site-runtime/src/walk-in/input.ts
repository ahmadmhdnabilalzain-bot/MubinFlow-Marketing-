// Pointer, touch, keys, scroll and history, turned into the flow's moves.
import type { Stage } from "./stage";
import type { Walk } from "./walk";

export interface Inputs {
  root: HTMLElement;
  stage: Stage | null;
  walk: Walk;
  count: number;
  mark(leaf: number): void;
}

/** The scroll position at which a leaf faces the visitor. */
export function scrollFor(leaf: number, count: number, top: number,
  travel: number): number {
  return top + (count > 1 ? (leaf / (count - 1)) * travel : 0);
}

const span = (root: HTMLElement) => {
  const s = root.querySelector<HTMLElement>(".wi-opening")!;
  const travel = Math.max(1, s.offsetHeight - innerHeight);
  return { top: s.offsetTop, travel };
};

function turnTo(o: Inputs, leaf: number): void {
  const next = Math.max(0, Math.min(o.count - 1, leaf));
  const { top, travel } = span(o.root);
  if (o.stage) scrollTo({ top: scrollFor(next, o.count, top, travel),
    behavior: "instant" });
  o.walk.show(next);
}

function pointers(o: Inputs, signal: AbortSignal): void {
  const canvas = o.root.querySelector("canvas")!;
  let start: { x: number; y: number } | null = null;
  const hover = (leaf: number | null) => {
    o.stage?.hover(leaf);
    o.mark(leaf ?? o.walk.facing());
    canvas.style.cursor = leaf === null ? "" : "pointer";
  };
  // a finger's first tap picks a leaf out; the second goes in
  let armed: number | null = null;
  const tap = (leaf: number) => {
    if (armed === leaf && leaf === o.walk.facing()) return o.walk.press(leaf);
    armed = leaf;
    turnTo(o, leaf);
    hover(leaf);
    o.root.dataset.armed = String(leaf);
  };
  addEventListener("pointermove", (e) => {
    // never the motion sensor, and a finger does not lean the folio
    if (e.pointerType === "mouse") o.stage?.point(e.clientX, e.clientY);
    if (e.pointerType === "mouse" && e.target === canvas) {
      hover(o.stage?.pick(e.clientX, e.clientY) ?? null);
    }
  }, { signal });
  canvas.addEventListener("pointerdown", (e) => {
    start = { x: e.clientX, y: e.clientY };
  }, { signal });
  canvas.addEventListener("pointercancel", () => { start = null; },
    { signal });
  canvas.addEventListener("pointerup", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      armed = null;
      delete o.root.dataset.armed;
      hover(null);
      turnTo(o, o.walk.facing() + (dx < 0 ? 1 : -1));
    } else if (Math.hypot(dx, dy) < 10) {
      const leaf = o.stage?.pick(e.clientX, e.clientY) ?? null;
      if (leaf === null) return;
      if (e.pointerType === "touch") tap(leaf);
      else o.walk.press(leaf);
    }
  }, { signal });
}

function links(o: Inputs, signal: AbortSignal): void {
  o.root.querySelectorAll<HTMLElement>(".wi-leaf").forEach((el, i) => {
    const link = el.querySelector<HTMLElement>(".wi-name")!;
    link.addEventListener("click", (e) => {
      // without the 3D, or held for a new tab, the link is a link
      if (!o.stage || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      o.walk.press(i);
    }, { signal });
    const over = () => { o.stage?.hover(i); o.mark(i); };
    const out = () => { o.stage?.hover(null); o.mark(o.walk.facing()); };
    // only the keyboard's focus turns the page: a tap's would move the
    // link from under the finger before it is a click
    link.addEventListener("focus", () => {
      if (link.matches(":focus-visible")) turnTo(o, i);
      over();
    }, { signal });
    link.addEventListener("blur", out, { signal });
    link.addEventListener("pointerenter", over, { signal });
    link.addEventListener("pointerleave", out, { signal });
  });
}

export function listen(o: Inputs): () => void {
  const stop = new AbortController(), { signal } = stop;
  pointers(o, signal);
  links(o, signal);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") return o.walk.cancel();
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (step && o.walk.walking() === null) {
      turnTo(o, o.walk.facing() + step);
    }
  }, { signal });
  addEventListener("scroll", () => {
    if (o.walk.walking() !== null || !o.stage) return;
    const { top, travel } = span(o.root);
    o.walk.scrolled(Math.min(1, Math.max(0, (scrollY - top) / travel)));
  }, { signal, passive: true });
  const size = () => o.stage?.resize(
    document.documentElement.clientWidth, innerHeight);
  addEventListener("resize", size, { signal });
  size();
  return () => stop.abort();
}
