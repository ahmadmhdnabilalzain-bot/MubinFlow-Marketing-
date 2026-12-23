// Reading progress: a thin bar fixed to the top of the page that fills
// as the visitor scrolls. Plain scroll listener, one frame a change.
// Under reduced motion the bar still tracks the scroll (it is a
// position marker, not decoration) but never eases between values.
import {
  nextFrame, stopFrame,
} from "../../../../../tools/lib/governor.mjs";
import type { Env } from "../../capabilities";
import { clamp } from "../../scroll/math";

/** 0 at the top, 1 at the very bottom; 0 when nothing scrolls. */
export function scrollFraction(top: number, scrollH: number,
  viewH: number): number {
  const room = scrollH - viewH;
  return room > 0 ? clamp(top / room) : 0;
}

export interface ProgressOptions {
  colour?: string; height?: number; rtl?: boolean; label?: string;
}
export interface Progress { el: HTMLElement; dispose: () => void }

export function mountProgress(doc: Document, env: Env,
  o: ProgressOptions = {}): Progress {
  const win = doc.defaultView!;
  // The bar fills the way the page reads: from the right on an Arabic page.
  const rtl = o.rtl ??
    win.getComputedStyle(doc.documentElement).direction === "rtl";
  const el = doc.createElement("div");
  el.setAttribute("role", "progressbar");
  el.setAttribute("aria-label", o.label ?? "Reading progress");
  el.setAttribute("aria-valuemin", "0");
  el.setAttribute("aria-valuemax", "100");
  const s = el.style;
  s.cssText = `position:fixed;top:0;inset-inline:0;z-index:2147483000;`
    + `height:${o.height ?? 3}px;pointer-events:none;`
    + `background:${o.colour ?? "currentColor"};`
    + `transform-origin:${rtl ? "right" : "left"} center;`
    + `transform:scaleX(0)`
    + (env.reducedMotion ? "" : ";transition:transform 80ms linear");
  doc.body.append(el);
  let raf = 0;
  const paint = (): void => {
    raf = 0;
    const root = doc.documentElement;
    const f = scrollFraction(win.scrollY, root.scrollHeight,
      win.innerHeight);
    s.transform = `scaleX(${f})`;
    el.setAttribute("aria-valuenow", String(Math.round(f * 100)));
  };
  const on = (): void => { if (!raf) raf = nextFrame(paint, win); };
  win.addEventListener("scroll", on, { passive: true });
  win.addEventListener("resize", on, { passive: true });
  paint();
  return { el, dispose: () => {
    win.removeEventListener("scroll", on);
    win.removeEventListener("resize", on);
    stopFrame(raf); el.remove();
  } };
}
