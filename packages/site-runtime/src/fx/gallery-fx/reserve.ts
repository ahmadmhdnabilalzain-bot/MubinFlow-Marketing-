// Keeps the page still while pictures load. Each picture's box is set
// from its width and height attributes, so its height is known before
// a byte arrives, and the gallery is marked ready once it is placed
// (a page may hide it until then with [data-fx-root]:not([data-fx-ready])).
export function reserve(root: HTMLElement): void {
  for (const img of Array.from(root.querySelectorAll("img"))) {
    const w = Number(img.getAttribute("width"));
    const h = Number(img.getAttribute("height"));
    const box = img.parentElement;
    if (!(w > 0 && h > 0) || !box) continue;
    // A picture still loading can draw as an empty inline box, so the
    // reserved box is its parent, which always has a width.
    if (getComputedStyle(box).display === "inline") box.style.display = "block";
    // A button shrinks to its content, so it is given the full width.
    box.style.width = "100%";
    box.style.aspectRatio = `${w} / ${h}`;
    img.style.cssText += ";display:block;width:100%;height:100%";
  }
}
export const markReady = (root: HTMLElement): void =>
  root.setAttribute("data-fx-ready", "");
export const unmark = (root: HTMLElement): void =>
  root.removeAttribute("data-fx-ready");
