// The visitor's pause control (W-WEB-FIX-SITE, item 7). Moving WebGL
// and canvas content on a built page can always be stopped: one visible
// button, 44 px high, holds every animation frame the page's blocks ask
// for, the page's own CSS animations and its films, and lets them go
// again. The hold sits on requestAnimationFrame, so no block needs its
// own switch. Under reduced motion nothing moves, so no button is made.
import { PAUSE_LOOK, paintPause }
  from "@src/site-shaders/src/pause-icon";
import { langOf } from "./lang";
import { follow } from "./pause-place";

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

// a film the visitor works by its own controls is theirs to play
const byItself = (v: HTMLVideoElement): boolean =>
  !v.controls && (v.loop || v.autoplay);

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
    if (!byItself(e.target)) return;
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
    // a short finite one (a flap in mid fall) is left to finish
    if (!endless(x)
      && Number(x.effect?.getComputedTiming().endTime) <= 5000) continue;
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
    if (on && !v.paused && byItself(v)) { films.add(v); v.pause(); }
    else if (!on && films.delete(v)) void v.play().catch(() => {});
  }
  document.documentElement.toggleAttribute("data-mf-paused", on);
}

const endless = (a: Animation): boolean =>
  a.effect?.getTiming().iterations === Infinity;

/** The blocks that move by themselves with no end. */
function movers(hosts: HTMLElement[]): HTMLElement[] {
  const open = hosts.filter((h) => !h.hasAttribute("data-mf-own-pause"));
  const ran = document.getAnimations().filter(endless).map((a) =>
    (a.effect as KeyframeEffect | null)?.target);
  return open.filter((h) => h.matches("[data-mf-moves]")
    || !!h.querySelector("canvas,video[loop]:not([controls]),"
      + "video[autoplay]:not([controls])")
    || ran.some((t) => !!t && h.contains(t)));
}

// the page's own endless animation, in no block
const pageMoves = (): boolean => document.getAnimations().some((a) =>
  endless(a) && !(a.effect as KeyframeEffect | null)?.target
    ?.closest("[data-mf-block]"));

/** True when something on the page moves by itself with no end: a
 * drawing, a looping clip, a block on a timer or an endless animation. */
export function anythingMoves(hosts: HTMLElement[]): boolean {
  return movers(hosts).length > 0 || pageMoves();
}

// animations that start later are held by the same switch; the flap
// board's short falls are not, so a paused board shows whole letters
const HELD = "html[data-mf-paused] *:not(.mf-flap *),"
  + "html[data-mf-paused] *:not(.mf-flap *)::before,"
  + "html[data-mf-paused] *:not(.mf-flap *)::after"
  + "{animation-play-state:paused!important}";

// by the moving block on screen (pause-place.ts), with room made under
// each block's words; in the screen's corner when the page itself moves
// (said twice over: a block's own rule for its buttons must not win)
const ONE = "button[data-mf-pause][data-mf-pause]";
const CSS = `${ONE}{${PAUSE_LOOK}position:fixed;z-index:2147483000}`
  + `${ONE}[data-mf-pause=fixed]{inset-block-end:16px;`
  + "min-block-size:44px;inset-inline-end:16px}"
  + "[data-mf-pause-room]{padding-block-end:60px!important}";
let unfollow = (): void => {};

/** The one control for a page; null when nothing on it moves. */
export function pauseControl(moving: boolean, words: Words,
  hosts: HTMLElement[] = []): HTMLButtonElement | null {
  document.querySelector("[data-mf-pause]")?.remove();
  unfollow();
  unfollow = () => {};
  document.querySelectorAll("[data-mf-pause-room]")
    .forEach((h) => h.removeAttribute("data-mf-pause-room"));
  if (!moving) return null;
  // a block that had its own button gives it up: one control a page
  document.querySelectorAll("[data-mf-own-pause] > button")
    .forEach((x) => x.remove());
  // the words come from the build (the gated line store, two lines)
  const lang = langOf(document.documentElement);
  const say = ["pause", "play"].map((k) => words[k]?.[lang]
    ?? (k === "play" ? "Play" : "Pause"));
  const own = pageMoves() ? [] : movers(hosts);
  const b = document.createElement("button");
  b.type = "button";
  b.setAttribute("data-mf-pause", own.length ? "" : "fixed");
  paintPause(b, paused, say);
  b.addEventListener("click", () => {
    hold(!paused); paintPause(b, paused, say);
  });
  if (!document.querySelector("style[data-mf-pause-css]")) {
    const s = document.createElement("style");
    s.setAttribute("data-mf-pause-css", "");
    s.textContent = CSS + HELD;
    document.head.append(s);
  }
  // a drawing measures its block, so a block with one keeps its size
  own.filter((h) => !h.querySelector("canvas"))
    .forEach((h) => h.setAttribute("data-mf-pause-room", ""));
  document.body.append(b);
  if (own.length) unfollow = follow(b, own);
  return b;
}
