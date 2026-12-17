// Runs inside the page: finds what a person meets only by moving, the
// horizontal strips (scroll-snap containers) and the folds (details
// that are closed, aria-expanded false), and keeps them in a list on
// `window` so the capture can act on the same element it measured.
// Passed to the browser whole, so it stands alone.

export type Found = {
  strips: { i: number; y: number; h: number; pages: number;
    label: string }[];
  folds: { i: number; y: number; how: "details" | "aria";
    label: string }[];
};

type Hold = { strips: Element[]; folds: Element[] };

/** Measures the page and fills window.__mfSet; returns what it found,
 * top to bottom. */
export function findMoving(): Found {
  const shown = (e: Element) => { const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden"
      && s.display !== "none"; };
  const text = (e: Element) => (e.textContent ?? "").replace(/\s+/g, " ")
    .trim().slice(0, 60);
  const top = (e: Element) => Math.round(e.getBoundingClientRect().top
    + scrollY);
  const snap = (e: Element) => { const t = getComputedStyle(e)
    .scrollSnapType; return t !== "none" && /^(x|inline|both)/.test(t); };
  const strips = Array.from(document.querySelectorAll("*")).filter((e) =>
    snap(e) && shown(e) && e.scrollWidth > e.clientWidth + 8);
  const details = Array.from(document.querySelectorAll(
    "details:not([open])")).filter((e) => {
    const s = e.querySelector(":scope > summary");
    return s !== null && shown(s); });
  const aria = Array.from(document.querySelectorAll(
    '[aria-expanded="false"]')).filter((e) => shown(e)
    && !e.closest("details:not([open])")
    && !(e instanceof HTMLAnchorElement && e.getAttribute("href")
      && !e.getAttribute("href")!.startsWith("#")));
  const folds = [...details, ...aria].sort((a, b) => top(a) - top(b));
  const hold: Hold = { strips: strips.sort((a, b) => top(a) - top(b)),
    folds };
  (window as unknown as { __mfSet: Hold }).__mfSet = hold;
  return {
    strips: hold.strips.map((e, i) => ({ i, y: top(e),
      h: Math.round(e.getBoundingClientRect().height),
      pages: Math.ceil(e.scrollWidth / e.clientWidth),
      label: e.getAttribute("aria-label") ?? text(e) })),
    folds: hold.folds.map((e, i) => ({ i, y: top(e),
      how: e.tagName === "DETAILS" ? "details" as const
        : "aria" as const,
      label: text(e) || e.getAttribute("aria-label")
        || e.getAttribute("title") || "a button" })) };
}

/** The element of a part, by its index in the last findMoving. */
export function partElement(a: { kind: "strips" | "folds"; i: number }):
  Element | null {
  const h = (window as unknown as { __mfSet?: Hold }).__mfSet;
  return h?.[a.kind][a.i] ?? null;
}
