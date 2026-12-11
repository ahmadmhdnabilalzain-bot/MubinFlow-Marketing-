// Horizontal scroll: vertical scrolling slides a track sideways. On
// phones and under reduced motion it becomes a native swipe row with
// snap points, which needs no script and keeps the thumb in control.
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
  const stop = onScrollFrame(win, () => {
    const tw = track.scrollWidth, vw = view.clientWidth;
    section.style.blockSize = `${sectionHeight(tw, vw, win.innerHeight)}px`;
    const r = section.getBoundingClientRect();
    p = pinProgress(r.top, r.height, win.innerHeight);
    track.style.transform =
      `translate3d(${trackOffset(p, tw, vw, rtl)}px,0,0)`;
  });
  return { form, progress: () => p, dispose: () => {
    stop();
    section.style.blockSize = saved[0]!;
    view.style.cssText = saved[1]!;
    track.style.cssText = saved[2]!;
  } };
}
