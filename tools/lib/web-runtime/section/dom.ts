// Shared by the section adapters: one style sheet a block, and a box
// around the mount's own children that is taken away again.
export function styleOnce(id: string, css: string): void {
  if (document.querySelector(`style[data-mf-css="${id}"]`)) return;
  const s = document.createElement("style");
  s.setAttribute("data-mf-css", id);
  s.textContent = css;
  document.head.append(s);
}

export function wrap(host: HTMLElement, attr: string): HTMLElement {
  const box = document.createElement("div");
  box.setAttribute(attr, "");
  box.append(...host.childNodes);
  host.append(box);
  return box;
}

export const unwrap = (box: HTMLElement): void =>
  box.replaceWith(...box.childNodes);

export const kids = (el: Element): HTMLElement[] =>
  Array.from(el.children) as HTMLElement[];

export const INK = "color-mix(in srgb,currentColor 14%,transparent)";
export const FOCUS = "outline:3px solid currentColor;outline-offset:2px";
