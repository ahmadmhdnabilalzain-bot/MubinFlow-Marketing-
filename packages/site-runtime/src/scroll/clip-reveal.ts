// Mask and clip reveals: each item is uncovered by an animated
// clip-path when it scrolls into view. Start and end follow the page
// direction. Content stays visible until the script runs; reduced
// motion leaves everything uncovered.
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
  if (form === "still" || typeof IntersectionObserver === "undefined") {
    return { form, dispose: () => undefined };
  }
  const rtl = isRtl(items[0] ?? document.documentElement);
  const kindOf = (e: HTMLElement) =>
    (e.dataset.clip as ClipKind | undefined) || o.kind || "up";
  items.forEach((e) => { e.style.clipPath = clipPath(kindOf(e), 0, rtl); });
  const dur = (o.duration ?? 800) * (form === "phone" ? 0.7 : 1);
  const gap = form === "phone" ? 0 : o.stagger ?? 80;
  let n = 0;
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const e = en.target as HTMLElement, k = kindOf(e);
      io.unobserve(e);
      const a = e.animate([{ clipPath: clipPath(k, 0, rtl) },
        { clipPath: clipPath(k, 1, rtl) }], { duration: dur,
        delay: (n++ % 5) * gap, easing: "cubic-bezier(.2,.7,.2,1)",
        fill: "both" });
      a.onfinish = () => { e.style.clipPath = ""; a.cancel(); };
    }
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });
  items.forEach((e) => io.observe(e));
  return { form, dispose: () => {
    io.disconnect(); items.forEach((e) => { e.style.clipPath = ""; });
  } };
}
