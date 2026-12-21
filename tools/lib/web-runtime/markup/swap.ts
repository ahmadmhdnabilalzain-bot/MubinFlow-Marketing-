// Draws a block beside the order's own fallback markup (R2B): the
// fallback is kept, hidden, and comes back if the block cannot be
// drawn, so a page never loses its words to a failed mount.
export function swapIn(host: HTMLElement, lang: string,
  draw: (box: HTMLElement) => void): HTMLElement {
  const old = document.createElement("div");
  old.hidden = true;
  old.setAttribute("data-mf-fallback", "");
  old.append(...host.childNodes);
  const box = document.createElement("div");
  box.setAttribute("dir", /^ar(-|$)/i.test(lang) ? "rtl" : "ltr");
  box.setAttribute("lang", lang);
  host.append(old, box);
  try {
    draw(box);
    if (!box.firstElementChild) throw new Error("nothing was drawn");
  } catch (e) {
    host.replaceChildren(...old.childNodes);
    throw e;
  }
  return box;
}

/** One style rule set a page gets once, however many blocks use it. */
export function styleOnce(key: string, css: string): void {
  const id = `mf-css-${key}`;
  if (document.getElementById(id)) return;
  const s = document.createElement("style");
  s.id = id;
  s.textContent = css;
  document.head.append(s);
}
