// Scroll reveals. Content is visible without scripts: the runtime adds
// the hiding class itself, and reduced motion shows everything at once.
import { animate } from "motion";
import type { Env } from "./capabilities";

export interface RevealOptions {
  selector?: string;
  distance?: number;
  duration?: number;
  stagger?: number;
}

export const HIDE_CSS =
  "html.js-reveal [data-reveal]:not([data-revealed]){opacity:0}";

// Mirrors the slide direction in right-to-left pages.
export function slideFrom(dir: string | undefined, rtl: boolean,
  distance: number): [number, number] {
  const sign = rtl ? -1 : 1;
  if (dir === "start") return [-distance * sign, 0];
  if (dir === "end") return [distance * sign, 0];
  return [0, distance];
}

function show(el: HTMLElement): void {
  el.dataset.revealed = "true";
  el.style.opacity = "";
}

export function reveal(root: ParentNode, env: Env,
  o: RevealOptions = {}): () => void {
  const items = [...root.querySelectorAll<HTMLElement>(
    o.selector ?? "[data-reveal]")];
  if (env.reducedMotion || typeof IntersectionObserver === "undefined") {
    items.forEach(show);
    return () => undefined;
  }
  const doc = items[0]?.ownerDocument ?? document;
  doc.documentElement.classList.add("js-reveal");
  const rtl = getComputedStyle(doc.documentElement).direction === "rtl";
  let n = 0;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      io.unobserve(el);
      const [x, y] = slideFrom(el.dataset.reveal || undefined, rtl,
        o.distance ?? 24);
      show(el);
      animate(el, { opacity: [0, 1], transform: [
        `translate(${x}px, ${y}px)`, "translate(0, 0)"] },
      { duration: (o.duration ?? 600) / 1000,
        delay: (n++ % 6) * (o.stagger ?? 60) / 1000 });
    }
  // No inset from the foot of the screen: at the end of a page an item
  // there could never scroll further up, and would stay unseen. No
  // share either: a block many screens tall never shows a tenth.
  }, { threshold: 0 });
  items.forEach((i) => io.observe(i));
  return () => { io.disconnect(); items.forEach(show); };
}
