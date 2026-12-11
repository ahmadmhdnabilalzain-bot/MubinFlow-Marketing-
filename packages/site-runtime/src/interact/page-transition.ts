// Page transitions on the View Transition API, with a direction that
// follows the reading direction: forward slides toward the end edge,
// which is the right in English and the left in Arabic. Without
// support, or with reduced motion, the change runs plainly and links
// still work. Builds on transitions.ts.
import type { Env } from "../capabilities";
import { isRtl } from "../capabilities";
import { enhanceLinks, supportsViewTransitions } from "../transitions";

export type Direction = "forward" | "back";

// -1 slides toward the left, +1 toward the right (physical).
export function slideSign(dir: Direction, rtl: boolean): 1 | -1 {
  const forwardLeft = !rtl; // new page comes from the end edge
  return (dir === "forward") === forwardLeft ? -1 : 1;
}

export function pageTransitionCss(rtl: boolean, ms = 320): string {
  const s = slideSign("forward", rtl);
  return "@view-transition{navigation:auto}" +
    `:root{--mf-vt-x:${s * 4}rem;--mf-vt-ms:${ms}ms}` +
    ".mf-vt-back{--mf-vt-x:" + `${-s * 4}rem}` +
    "::view-transition-old(root){animation:var(--mf-vt-ms) ease-in both" +
    " mf-vt-out}::view-transition-new(root){animation:var(--mf-vt-ms)" +
    " ease-out both mf-vt-in}" +
    "@keyframes mf-vt-out{to{opacity:0;translate:var(--mf-vt-x) 0}}" +
    "@keyframes mf-vt-in{from{opacity:0;translate:calc(var(--mf-vt-x)*-1) 0}}" +
    "@media (prefers-reduced-motion:reduce){::view-transition-group(*)," +
    "::view-transition-old(*),::view-transition-new(*){animation:none}}";
}

export interface PageTransitions { dispose: () => void; animated: boolean }

// Installs the styles and takes over marked links (a[data-transition])
// for in-page swaps. `swap` loads and shows the next page content.
export function mountPageTransitions(env: Env,
  swap: (url: URL, dir: Direction) => Promise<void>,
  doc: Document = document): PageTransitions {
  const animated = !env.reducedMotion && supportsViewTransitions(doc);
  const style = doc.createElement("style");
  style.textContent = animated ?
    pageTransitionCss(isRtl(doc.documentElement)) : "";
  doc.head.append(style);
  const off = enhanceLinks(env, async (url) => {
    const back = url.pathname < location.pathname;
    const dir: Direction = back ? "back" : "forward";
    doc.documentElement.classList.toggle("mf-vt-back", back);
    try { await swap(url, dir); } finally {
      doc.documentElement.classList.remove("mf-vt-back");
    }
  }, doc);
  return { animated, dispose() { off(); style.remove(); } };
}
