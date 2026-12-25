// Horizontal scroll: vertical scrolling slides a track sideways. On
// phones and under reduced motion it becomes a native swipe row with
// snap points, which needs no script and keeps the thumb in control.
import {
  nextFrame,
} from "../../../../tools/lib/governor.mjs";
import type { Env } from "../capabilities";
import { isRtl } from "../capabilities";
import { onScrollFrame } from "./frame";
import { chooseForm, type Block } from "./form";
import { pinProgress, sectionHeight, trackOffset } from "./math";

export interface HScroll extends Block { progress: () => number }

function nativeRow(view: HTMLElement, track: HTMLElement): () => void {
  const saved = [view.style.cssText, track.style.cssText];
  view.style.overflowX = "auto";
  view.style.setProperty("scroll-snap-type", "x mandatory");
  view.style.setProperty("overscroll-behavior-x", "contain");
  track.style.display = "flex";
  [...track.children].forEach((c) =>
    ((c as HTMLElement).style.scrollSnapAlign = "start"));
  return () => {
    view.style.cssText = saved[0]!;
    track.style.cssText = saved[1]!;
  };
}

/** A link or field reached by keyboard may sit off to the side. The
 * page is scrolled to where the track shows it; the clipped view is
 * never scrolled itself, or the track would end short. */
function followFocus(section: HTMLElement, view: HTMLElement,
  track: HTMLElement, rtl: boolean): () => void {
  const win = section.ownerDocument.defaultView!;
  const show = (e: FocusEvent): void => {
    const el = e.target as HTMLElement;
    nextFrame(() => {
      view.scrollLeft = 0;
      // already in view (a press with the mouse): the page stays put
      const seen = el.getBoundingClientRect(),
        v = view.getBoundingClientRect();
      if (seen.left >= v.left && seen.right <= v.right &&
        seen.top >= 0 && seen.bottom <= win.innerHeight) return;
      const travel = track.scrollWidth - view.clientWidth;
      if (travel <= 0) return;
      const a = el.getBoundingClientRect(), t = track.getBoundingClientRect();
      const from = rtl ? t.right - a.right : a.left - t.left;
      const want = from - (view.clientWidth - a.width) / 2;
      const p = Math.min(1, Math.max(0, want / travel));
      const r = section.getBoundingClientRect();
      const room = r.height - win.innerHeight;
      win.scrollTo({ top: win.scrollY + r.top + room * p,
        behavior: "instant" });
    }, win);
  };
  track.addEventListener("focusin", show);
  return () => track.removeEventListener("focusin", show);
}

export function mountHScroll(section: HTMLElement, track: HTMLElement,
  env: Env): HScroll {
  const view = track.parentElement!;
  const win = section.ownerDocument.defaultView!;
  const form = chooseForm(env);
  if (form !== "full") {
    const undo = nativeRow(view, track);
    return { form, progress: () => 0, dispose: undo };
  }
  const rtl = isRtl(section);
  const saved = [section.style.blockSize, view.style.cssText,
    track.style.cssText];
  view.style.cssText += ";position:sticky;inset-block-start:0;" +
    "block-size:100vh;overflow:hidden";
  track.style.willChange = "transform";
  let p = 0;
  const unfollow = followFocus(section, view, track, rtl);
  const stop = onScrollFrame(win, () => {
    const tw = track.scrollWidth, vw = view.clientWidth;
    section.style.blockSize = `${sectionHeight(tw, vw, win.innerHeight)}px`;
    const r = section.getBoundingClientRect();
    p = pinProgress(r.top, r.height, win.innerHeight);
    track.style.transform =
      `translate3d(${trackOffset(p, tw, vw, rtl)}px,0,0)`;
  });
  return { form, progress: () => p, dispose: () => {
    stop(); unfollow();
    section.style.blockSize = saved[0]!;
    view.style.cssText = saved[1]!;
    track.style.cssText = saved[2]!;
  } };
}
