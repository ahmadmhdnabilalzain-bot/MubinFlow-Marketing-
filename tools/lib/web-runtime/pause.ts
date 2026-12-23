// The visitor's pause control (W-WEB-FIX-SITE, item 7). Moving WebGL
// and canvas content on a built page can always be stopped: one visible
// button, 44 px high, holds every animation frame the page's blocks ask
// for, the page's own CSS animations and its films, and lets them go
// again. The hold sits on requestAnimationFrame, so no block needs its
// own switch. Under reduced motion nothing moves, so no button is made.
import { langOf } from "./lang";

export type Words = Record<string, { en: string; ar: string }>;

let paused = false;
let held = new Map<number, FrameRequestCallback>();
let next = 2_000_000_000;
let installed = false;
const films = new Set<HTMLMediaElement>();
// only what this switch stopped is started again by it
const stopped = new Set<Animation>();
// the time spent paused is taken off every frame time a block is told,
// so a block's own frame budget does not read the pause as a slow frame
let offset = 0;
let since = 0;

/** Puts the frame hold in place; safe to call twice. */
export function installPause(): void {
  if (installed) return;
  installed = true;
  const raf = window.requestAnimationFrame.bind(window);
  const caf = window.cancelAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => {
    if (!paused) return raf((t) => cb(t - offset));
    held.set(next += 1, cb);
    return next;
  };
  window.cancelAnimationFrame = (id) => {
    if (!held.delete(id)) caf(id);
  };
  // a clip started while the page is paused (it scrolled into view)
  document.addEventListener("play", (e) => {
    if (!paused || !(e.target instanceof HTMLVideoElement)) return;
    films.add(e.target); e.target.pause();
  }, true);
  (window as any).__mfRaf = raf;
  (window as any).__mfHeld = () => held.size;
}

function hold(on: boolean): void {
  paused = on;
  const raf = (window as any).__mfRaf as typeof requestAnimationFrame;
  if (on) since = performance.now();
  else {
    offset += performance.now() - since;
    const todo = held;
    held = new Map();
    todo.forEach((cb) => raf((t) => cb(t - offset)));
  }
  // CSS animations, and endless script ones (a strip that drifts)
  for (const x of on ? document.getAnimations() : []) {
    if (!(x instanceof CSSAnimation) && !endless(x)) continue;
    if (x.playState !== "running") continue;
    x.pause(); stopped.add(x);
  }
  if (!on) {
    for (const x of stopped) {
      try { x.play(); } catch { /* it ended */ }
    }
    stopped.clear();
  }
  for (const v of document.querySelectorAll("video")) {
    if (on && !v.paused) { films.add(v); v.pause(); }
    else if (!on && films.delete(v)) void v.play().catch(() => {});
  }
  document.documentElement.toggleAttribute("data-mf-paused", on);
}

const endless = (a: Animation): boolean =>
  a.effect?.getTiming().iterations === Infinity;

/** True when something on the page moves by itself with no end: a
 * drawing, a looping clip, a block on a timer or an endless animation. */
export function anythingMoves(hosts: HTMLElement[]): boolean {
  const open = hosts.filter((h) => !h.hasAttribute("data-mf-own-pause"));
  const block = (h: Element) => h.matches("[data-mf-moves]")
    || !!h.querySelector("canvas,video[loop]:not([controls]),"
      + "video[autoplay]:not([controls])");
  const own = (a: Animation) => !!(a.effect as KeyframeEffect | null)
    ?.target?.closest("[data-mf-own-pause]");
  return open.some(block)
    || document.getAnimations().some((a) => endless(a) && !own(a));
}

// animations that start later are held by the same switch
const HELD = "html[data-mf-paused] *,html[data-mf-paused] *::before,"
  + "html[data-mf-paused] *::after{animation-play-state:paused!important}";

const CSS = "[data-mf-pause]{position:fixed;inset-block-end:16px;"
  + "inset-inline-end:16px;z-index:2147483000;min-block-size:44px;"
  + "min-inline-size:44px;padding:0 16px;border-radius:22px;"
  + "border:1px solid rgba(255,255,255,.7);background:rgba(0,0,0,.78);"
  + "color:#fff;font:600 14px/1 system-ui,-apple-system,sans-serif;"
  + "cursor:pointer}[data-mf-pause]:focus-visible{outline:3px solid "
  + "#fff;outline-offset:3px}";

/** The one control; null when nothing on the page moves. */
export function pauseControl(moving: boolean, words: Words):
  HTMLButtonElement | null {
  document.querySelector("[data-mf-pause]")?.remove();
  if (!moving) return null;
  // the words come from the build (the gated line store, two lines)
  const lang = langOf(document.documentElement);
  const say = (k: string) => words[k]?.[lang] ?? (k === "play" ? "Play"
    : "Pause");
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("data-mf-pause", "");
  b.setAttribute("aria-pressed", String(paused));
  const label = () => {
    b.textContent = say(paused ? "play" : "pause");
    b.setAttribute("aria-pressed", String(paused));
  };
  label();
  b.addEventListener("click", () => { hold(!paused); label(); });
  if (!document.querySelector("style[data-mf-pause-css]")) {
    const s = document.createElement("style");
    s.setAttribute("data-mf-pause-css", "");
    s.textContent = CSS + HELD;
    document.head.append(s);
  }
  document.body.append(b);
  return b;
}
