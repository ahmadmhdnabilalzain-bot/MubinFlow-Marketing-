// Mask and clip reveals: each item is uncovered by an animated
// clip-path when it scrolls into view. Start and end follow the page
// direction. Content stays visible until the script runs; reduced
// motion leaves everything uncovered.
import {
  nextFrame,
} from "../../../../tools/lib/governor.mjs";
import { isRtl, type Env } from "../capabilities";
import { chooseForm, type Block } from "./form";
import { clipPath, type ClipKind } from "./math";

export interface ClipOptions {
  selector?: string; kind?: ClipKind; duration?: number; stagger?: number;
}

export function mountClipReveal(root: ParentNode, env: Env,
  o: ClipOptions = {}): Block {
  const items = [...root.querySelectorAll<HTMLElement>(
    o.selector ?? "[data-clip]")];
  const form = chooseForm(env);
  if (form === "still") {
    return { form, dispose: () => undefined };
  }
  const rtl = isRtl(items[0] ?? document.documentElement);
  const kindOf = (e: HTMLElement) =>
    (e.dataset.clip as ClipKind | undefined) || o.kind || "up";
  items.forEach((e) => { e.style.clipPath = clipPath(kindOf(e), 0, rtl); });
  const dur = (o.duration ?? 800) * (form === "phone" ? 0.7 : 1);
  const gap = form === "phone" ? 0 : o.stagger ?? 80;
  let n = 0;
  const pending = new Set(items);
  const seen = (e: HTMLElement) => {
    const r = e.getBoundingClientRect(), h = innerHeight;
    // The layout box is measured, not painted: a clipped box has no
    // visible area for IntersectionObserver.
    if (r.width === 0 && r.height === 0) return false;
    // at the end of the page nothing scrolls further up: the whole
    // screen counts, or the last items would stay clipped for ever
    const end = scrollY + h >= document.documentElement.scrollHeight - 2;
    const vis = Math.min(r.bottom, end ? h : h * 0.9) - Math.max(r.top, 0);
    return vis >= Math.min(r.height, h) * 0.15 && vis > 0;
  };
  const reveal = (e: HTMLElement) => {
    const k = kindOf(e);
    pending.delete(e);
    const a = e.animate([{ clipPath: clipPath(k, 0, rtl) },
      { clipPath: clipPath(k, 1, rtl) }], { duration: dur,
      delay: (n++ % 5) * gap, easing: "cubic-bezier(.2,.7,.2,1)",
      fill: "both" });
    a.onfinish = () => { e.style.clipPath = ""; a.cancel(); };
  };
  let queued = false;
  const check = () => {
    queued = false;
    for (const e of [...pending]) if (seen(e)) reveal(e);
  };
  const queue = () => {
    if (queued || pending.size === 0) return;
    queued = true; nextFrame(check);
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  queue();
  return { form, dispose: () => {
    removeEventListener("scroll", queue);
    removeEventListener("resize", queue);
    items.forEach((e) => { e.style.clipPath = ""; });
  } };
}
