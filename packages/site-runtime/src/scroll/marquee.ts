// Marquee: a looping strip that runs on the compositor through the Web
// Animations API, so it costs no JavaScript per frame. It pauses when
// off screen, on hover and on focus, and stands still (as a plain
// scrollable row) under reduced motion.
import { isRtl, type Env } from "../capabilities";
import { watchSize } from "../interact/resize";
import { chooseForm, type Block } from "./form";
import {
  cloneCount, marqueeDuration, marqueeKeyframes,
} from "./math";

export interface MarqueeOptions {
  speed?: number; reverse?: boolean;
  /** True while the reader has stopped it: nothing resumes it. */
  held?: () => boolean;
}

function copy(strip: HTMLElement, base: HTMLElement[]): HTMLElement[] {
  return base.map((c) => {
    const d = c.cloneNode(true) as HTMLElement;
    d.setAttribute("aria-hidden", "true");
    d.querySelectorAll("a,button").forEach((x) =>
      x.setAttribute("tabindex", "-1"));
    strip.append(d);
    return d;
  });
}

export function mountMarquee(strip: HTMLElement, env: Env,
  o: MarqueeOptions = {}): Block {
  const form = chooseForm(env);
  if (form === "still") {
    strip.style.overflowX = "auto";
    return { form, dispose: () => { strip.style.overflowX = ""; } };
  }
  const rtl = isRtl(strip);
  const view = strip.parentElement ?? strip;
  const base = [...strip.children] as HTMLElement[];
  const width = strip.scrollWidth;
  const clones: HTMLElement[] = [];
  // copies are only ever added, so the running loop never jumps
  const fill = () => {
    const n = cloneCount(width, view.clientWidth) + 1;
    while (clones.length < n * base.length) clones.push(...copy(strip, base));
  };
  fill();
  const unwatch = watchSize(view, fill);
  const speed = (o.speed ?? 60) * (form === "phone" ? 0.7 : 1);
  const anim = strip.animate(
    marqueeKeyframes(width, rtl, o.reverse === true),
    { duration: marqueeDuration(width, speed) * 1000, iterations: Infinity });
  const go = (on: boolean) =>
    (on && !o.held?.() ? anim.play() : anim.pause());
  const io = new IntersectionObserver((e) => go(e[0]!.isIntersecting));
  io.observe(view);
  const pause = () => go(false), play = () => go(true);
  view.addEventListener("pointerenter", pause);
  view.addEventListener("pointerleave", play);
  view.addEventListener("focusin", pause);
  view.addEventListener("focusout", play);
  return { form, dispose: () => {
    io.disconnect(); unwatch(); anim.cancel();
    clones.forEach((c) => c.remove());
    view.removeEventListener("pointerenter", pause);
    view.removeEventListener("pointerleave", play);
    view.removeEventListener("focusin", pause);
    view.removeEventListener("focusout", play);
  } };
}
