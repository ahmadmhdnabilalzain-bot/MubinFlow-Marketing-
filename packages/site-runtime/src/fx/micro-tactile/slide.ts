// Slide to confirm. Pointer: drag the handle to the end. Keyboard: the
// handle is a slider, so the arrow keys move it, Home and End jump.
// Reaching the end confirms once; letting go short of 90 % springs back.
import { COPY, type Lang } from "./copy";
import {
  announce, confirmEvent, hiddenText, isReduced, uid, type Control,
} from "./live";
import { injectStyle } from "./style";

export const SLIDE_STEP = 10;
export const SLIDE_SNAP = 90;

// The next value for a key, 0 to 100. In a right-to-left page the
// "forward" arrow is the left one.
export function slideKey(value: number, key: string, rtl = false): number {
  const fwd = rtl ? "ArrowLeft" : "ArrowRight";
  const back = rtl ? "ArrowRight" : "ArrowLeft";
  const up = key === fwd || key === "ArrowUp";
  const down = key === back || key === "ArrowDown";
  if (key === "Home") return 0;
  if (key === "End") return 100;
  if (up) return Math.min(100, value + SLIDE_STEP);
  if (down) return Math.max(0, value - SLIDE_STEP);
  return value;
}

// Pointer position along the track as 0 to 100, from the start edge.
export function slideFromPointer(x: number, left: number, width: number,
  handle: number, rtl = false): number {
  const run = Math.max(1, width - handle);
  const off = rtl ? left + width - x - handle / 2 : x - left - handle / 2;
  return Math.min(100, Math.max(0, (off / run) * 100));
}

// Where a release lands: the end if far enough, else back at the start.
export const slideRelease = (value: number): number =>
  value >= SLIDE_SNAP ? 100 : 0;

export interface SlideOpts {
  label: string;
  lang?: Lang;
  reduced?: boolean;
  onConfirm?: (el: HTMLElement) => void;
}

export function mountSlide(host: HTMLElement, o: SlideOpts): Control {
  const doc = host.ownerDocument;
  injectStyle(doc);
  const copy = COPY[o.lang ?? "en"], reduced = o.reduced ?? isReduced();
  const track = doc.createElement("div");
  track.className = "mt-slide"; track.dataset["state"] = "idle";
  const text = doc.createElement("span");
  text.className = "mt-text"; text.textContent = o.label;
  const h = doc.createElement("div");
  h.className = "mt-handle"; h.tabIndex = 0; h.setAttribute("role", "slider");
  for (const [k, v] of [["aria-valuemin", "0"], ["aria-valuemax", "100"],
    ["aria-valuenow", "0"], ["aria-label", o.label]] as const)
    h.setAttribute(k, v);
  const hint = hiddenText(doc, uid("mt-slide-hint"), copy.slideHint);
  h.setAttribute("aria-describedby", hint.id);
  track.append(text, h); host.append(track, hint);
  let value = 0, drag = false;
  const rtl = () => getComputedStyle(track).direction === "rtl";
  const set = (v: number, animate: boolean) => {
    value = v; h.setAttribute("aria-valuenow", String(Math.round(v)));
    const run = track.clientWidth - h.offsetWidth;
    h.style.transition = animate && !reduced ? "transform .25s" : "none";
    h.style.setProperty("--x", `${(v / 100) * run}px`);
  };
  const settle = () => {
    if (slideRelease(value) < 100) return set(0, true);
    set(100, true); track.dataset["state"] = "done";
    announce(copy.slideDone, doc);
    confirmEvent(track, "slide"); o.onConfirm?.(track);
  };
  h.addEventListener("keydown", (e) => {
    if (track.dataset["state"] === "done") return;
    const next = slideKey(value, e.key, rtl());
    if (next === value) return;
    e.preventDefault(); set(next, true);
    if (next === 100) settle();
  });
  h.addEventListener("pointerdown", (e) => {
    if (track.dataset["state"] === "done" || e.button !== 0) return;
    drag = true; h.setPointerCapture?.(e.pointerId);
  });
  h.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const r = track.getBoundingClientRect();
    const at = slideFromPointer(e.clientX, r.left, r.width, h.offsetWidth,
      rtl());
    set(at, false);
  });
  const end = () => { if (drag) { drag = false; settle(); } };
  h.addEventListener("pointerup", end);
  // a gesture the browser takes away is not a yes
  h.addEventListener("pointercancel", () => {
    if (drag) { drag = false; set(0, true); }
  });
  return {
    el: track, state: () => track.dataset["state"] ?? "idle",
    destroy() { track.remove(); hint.remove(); },
  };
}
