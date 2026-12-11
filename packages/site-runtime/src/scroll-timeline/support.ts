// Does this browser run CSS scroll-driven animations?
export function supportsScrollTimeline(win: Window = window): boolean {
  try {
    const css = (win as Window & { CSS?: typeof CSS }).CSS;
    return css?.supports?.("animation-timeline", "view()") === true &&
      css.supports("animation-range", "contain 0% contain 100%");
  } catch { return false; }
}

let counter = 0;
export const uid = (p: string): string => `${p}-${++counter}`;

// One shared style element per document for the generated rules.
export function sheet(doc: Document): HTMLStyleElement {
  let el = doc.head.querySelector<HTMLStyleElement>(
    "style[data-scroll-timeline]");
  if (!el) {
    el = doc.createElement("style");
    el.dataset.scrollTimeline = "";
    doc.head.append(el);
  }
  return el;
}

export function addRule(doc: Document, css: string): () => void {
  const node = doc.createTextNode(css);
  sheet(doc).append(node);
  return () => node.remove();
}
