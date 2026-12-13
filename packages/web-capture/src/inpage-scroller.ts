// Some pages lock the document and scroll one inner box instead. The
// functions here find that box and free it, so the page can be taken
// whole. They run inside the page.

/** Marks the biggest inner scroller if the document itself cannot
 * scroll; returns its scroll height, or 0 if there is none. */
export function findScroller(): number {
  const vh = innerHeight;
  const doc = Math.max(document.documentElement.scrollHeight,
    document.body?.scrollHeight ?? 0);
  if (doc > vh * 1.2) return 0;
  let best: HTMLElement | null = null;
  for (const e of Array.from(document.querySelectorAll<HTMLElement>(
    "body *")).slice(0, 5000)) {
    const o = getComputedStyle(e).overflowY;
    if (!/auto|scroll/.test(o) || e.scrollHeight < vh * 1.5
      || e.clientWidth < innerWidth * 0.6) continue;
    if (!best || e.scrollHeight > best.scrollHeight) best = e;
  }
  document.querySelectorAll("[data-wc-scroller]").forEach((e) =>
    e.removeAttribute("data-wc-scroller"));
  best?.setAttribute("data-wc-scroller", "1");
  return best ? best.scrollHeight : 0;
}

/** Scrolls the marked box to `to`; returns its scroll height. */
export function scrollInner(to: number): number {
  const e = document.querySelector<HTMLElement>("[data-wc-scroller]");
  if (!e) return 0;
  e.scrollTop = to;
  return e.scrollHeight;
}

/** Lets the marked box and its parents grow to their content, so
 * the document is as tall as what the box held. */
export function freeScroller(): number {
  const e = document.querySelector<HTMLElement>("[data-wc-scroller]");
  if (!e) return 0;
  e.scrollTop = 0;
  const free = (x: HTMLElement) => {
    for (const k of ["height", "max-height"]) x.style.setProperty(k,
      k === "height" ? "auto" : "none", "important");
    x.style.setProperty("overflow", "visible", "important"); };
  for (let x: HTMLElement | null = e; x; x = x.parentElement) free(x);
  return Math.max(document.documentElement.scrollHeight,
    document.body?.scrollHeight ?? 0);
}
