// Page transitions through the View Transition API. An enhancement
// only: when it is missing, or motion is reduced, the link or change
// runs plainly and a normal link still works.
import type { Env } from "./capabilities";

type VtDoc = Document & {
  startViewTransition?: (cb: () => void | Promise<void>) =>
    { finished: Promise<void> };
};

export const supportsViewTransitions = (d: Document = document): boolean =>
  typeof (d as VtDoc).startViewTransition === "function";

// For multi-page sites: the browser fades between pages by itself.
export const transitionCss = (reduced: boolean): string => reduced ? "" :
  "@view-transition{navigation:auto}" +
  "::view-transition-old(root),::view-transition-new(root)" +
  "{animation-duration:250ms}";

export async function withTransition(
  env: Env, change: () => void | Promise<void>, d: Document = document,
): Promise<"animated" | "plain"> {
  if (env.reducedMotion || !supportsViewTransitions(d)) {
    await change();
    return "plain";
  }
  await (d as VtDoc).startViewTransition!(change).finished;
  return "animated";
}

// In-page route swaps (hash or tab changes) use the same path. Links
// are never prevented unless the page supplies its own swap.
export function enhanceLinks(env: Env, swap: (url: URL) => Promise<void>,
  d: Document = document): () => void {
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element).closest?.("a[data-transition]");
    if (!(a instanceof HTMLAnchorElement)) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey ||
      e.shiftKey || a.target || a.origin !== location.origin) return;
    e.preventDefault();
    const url = new URL(a.href);
    void withTransition(env, () => swap(url), d).catch(() => {
      location.href = a.href;
    });
  };
  d.addEventListener("click", onClick);
  return () => d.removeEventListener("click", onClick);
}
