// Shared by the section adapters: one style sheet a block, and a box
// around the mount's own children that is taken away again.
import type { Adapter } from "../core";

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

/** The first solid colour behind an element, or white. */
export function behind(el: Element | null): string {
  for (; el; el = el.parentElement) {
    const c = getComputedStyle(el).backgroundColor;
    if (c !== "rgba(0, 0, 0, 0)" && c !== "transparent") return c;
  }
  return "#fff";
}

/** Links drawn as buttons, 48px high, in the text's own colour. */
export const buttons = (sel: string): string => `${sel}{display:inline-flex;`
  + "align-items:center;justify-content:center;min-block-size:48px;"
  + "padding:0 24px;border-radius:12px;border:1px solid currentColor;"
  + "color:inherit;font-weight:600;text-decoration:none;"
  + "margin-inline-end:8px;margin-block-end:8px;unicode-bidi:plaintext}"
  + `${sel}:focus-visible`
  + `{${FOCUS}}`;

/** A section that is its style sheet and one box. */
export const styled = (id: string, attr: string, css: string): Adapter =>
  (host) => {
    styleOnce(id, css);
    const box = wrap(host, attr);
    return { dispose: () => unwrap(box) };
  };
