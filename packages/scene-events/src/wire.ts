// The browser side of each binding: what real events feed it. Each
// function adds listeners through `on`, which also records how to take
// them off again.
import { clamp01 } from "./ease";
import type { Appear } from "./appear";
import type { Hover, MouseMove } from "./pointer";
import type { ScrollInView, WhileScrolling } from "./scroll";
import type { Scrub } from "./scrub";
import type { PointerKind } from "./types";

export type On = (t: EventTarget, type: string,
  fn: (e: Event) => void) => void;

const kindOf = (e: Event): PointerKind =>
  ((e as PointerEvent).pointerType || "mouse") as PointerKind;

/** Where the pointer is inside the element, 0..1 on each axis. */
function place(el: HTMLElement, e: Event): [number, number] {
  const r = el.getBoundingClientRect(), p = e as PointerEvent;
  return [clamp01(r.width ? (p.clientX - r.left) / r.width : 0.5),
    clamp01(r.height ? (p.clientY - r.top) / r.height : 0.5)];
}

export function wireAppear(el: HTMLElement, b: Appear, threshold: number,
  win: Window, off: (fn: () => void) => void, kick: () => void): void {
  const IO = (win as Window & typeof globalThis).IntersectionObserver;
  if (!IO) { b.inView(true); kick(); return; }
  // A block taller than the screen can never show that share of itself,
  // so filling the same share of the screen counts too.
  const enough = (e: IntersectionObserverEntry) => e.isIntersecting
    && (e.intersectionRatio >= threshold || e.intersectionRect.height
      >= (e.rootBounds?.height ?? win.innerHeight) * threshold);
  const io = new IO(es => {
    for (const e of es) b.inView(enough(e));
    kick();
  }, { threshold: [threshold,
    ...Array.from({ length: 101 }, (_, i) => i / 100)] });
  io.observe(el);
  off(() => io.disconnect());
}

export function wireScrollInView(el: HTMLElement, b: ScrollInView,
  win: Window, on: On): void {
  const run = () => {
    const r = el.getBoundingClientRect();
    b.measure(r.top, r.height, win.innerHeight);
  };
  on(win, "scroll", run);
  on(win, "resize", run);
  run();
}

export function wireWhileScrolling(b: WhileScrolling, win: Window,
  on: On, kick: () => void): void {
  on(win, "scroll", () => {
    b.scroll(win.scrollY, win.performance.now()); kick();
  });
}

export function wireHover(el: HTMLElement, b: Hover, on: On,
  kick: () => void): void {
  on(el, "pointerenter", e => { b.enter(kindOf(e)); kick(); });
  on(el, "pointerleave", e => { b.leave(kindOf(e)); kick(); });
  // Keyboard focus does what a mouse does; a click or tap is left alone.
  let held = false;
  on(el, "focusin", e => {
    const at = e.target as Partial<Element> | null;
    if (held || !at?.matches?.(":focus-visible")) return;
    held = true; b.enter("mouse"); kick();
  });
  on(el, "focusout", e => {
    const to = (e as FocusEvent).relatedTarget as Node | null;
    if (!held || (to && el.contains(to))) return;
    held = false; b.leave("mouse"); kick();
  });
}

export function wireMouseMove(el: HTMLElement, b: MouseMove, on: On,
  kick: () => void): void {
  on(el, "pointermove", e => {
    const [x, y] = place(el, e); b.move(x, y, kindOf(e)); kick();
  });
  on(el, "pointerleave", () => { b.leave(); kick(); });
}

export function wireScrub(el: HTMLElement, b: Scrub, on: On,
  kick: () => void): void {
  on(el, "pointermove", e => {
    const [x, y] = place(el, e); b.move(x, y, kindOf(e)); kick();
  });
}
