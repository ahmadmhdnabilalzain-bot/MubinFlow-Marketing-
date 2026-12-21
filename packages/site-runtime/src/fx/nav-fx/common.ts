// Shared by the three menus: one style block, item lookup, and the
// arrow keys. Items stay real links or buttons, so Tab reaches every
// one of them with or without these effects.
export const STYLE_ID = "nf-fx-style";
const CSS = [
  ".nf-goo-layer{position:absolute;inset:0;z-index:0;",
  "pointer-events:none}",
  ".nf-goo-blob{position:absolute;left:0;top:0;border-radius:999px;",
  "background:var(--nf-blob,#111);will-change:transform}",
  ".nf-flow-row{position:relative;overflow:hidden}",
  ".nf-flow-over{position:absolute;inset:0;overflow:hidden;",
  "pointer-events:none;visibility:hidden;display:flex;",
  "align-items:center;background:var(--nf-flow-bg,#111);",
  "color:var(--nf-flow-fg,#fff)}",
  ".nf-flow-track{display:flex;gap:2rem;white-space:nowrap;",
  "width:max-content;animation:nf-marquee 12s linear infinite}",
  "@keyframes nf-marquee{to{transform:translateX(-50%)}}",
].join("");

export function ensureStyle(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const s = doc.createElement("style");
  s.id = STYLE_ID;
  s.textContent = CSS;
  doc.head.appendChild(s);
}

export const isRtl = (el: Element): boolean =>
  (el.ownerDocument.defaultView?.getComputedStyle(el).direction ?? "ltr")
  === "rtl";

// Items are marked data-nav-item, or are the links and buttons inside.
export function itemsOf(root: HTMLElement): HTMLElement[] {
  const marked = root.querySelectorAll<HTMLElement>("[data-nav-item]");
  return Array.from(marked.length ? marked :
    root.querySelectorAll<HTMLElement>("a[href],button"));
}

// Which item a key moves focus to. In a right-to-left row the
// arrows follow the reading order, so ArrowRight goes back one.
export function nextIndex(key: string, i: number, n: number,
  rtl: boolean): number {
  if (n <= 0) return -1;
  const flip = rtl ? -1 : 1;
  const step: Record<string, number> = {
    ArrowRight: flip, ArrowLeft: -flip, ArrowDown: 1, ArrowUp: -1,
  };
  if (key === "Home") return 0;
  if (key === "End") return n - 1;
  const d = step[key];
  if (d === undefined) return i;
  return Math.min(n - 1, Math.max(0, i + d));
}

export function wireKeys(root: HTMLElement, items: HTMLElement[],
  rtl: () => boolean): () => void {
  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const i = items.indexOf(e.target as HTMLElement);
    if (i < 0) return;
    const j = nextIndex(e.key, i, items.length, rtl());
    if (j === i) return;
    e.preventDefault();
    items[j]!.focus();
  };
  root.addEventListener("keydown", onKey);
  return () => root.removeEventListener("keydown", onKey);
}
