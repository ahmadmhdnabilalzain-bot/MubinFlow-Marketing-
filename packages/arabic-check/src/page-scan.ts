// Runs inside the page: finds the Arabic blocks and what shows them.
export type Block = {
  id: number; text: string; lang: string | null; dir: string | null;
  direction: string; fontSize: number; families: string;
  w: number; h: number;
};

export type ScanResult = {
  blocks: Block[]; domText: string; images: number;
};

/** Source of the in-page scan, passed to page.evaluate. */
export function scanPage(): ScanResult {
  const AR = /[ء-يٮ-ۓ]/;
  const own = (el: Element) => [...el.childNodes].some(
    (n) => n.nodeType === 3 && AR.test(n.textContent ?? ""));
  const shown = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0
      && getComputedStyle(el).visibility !== "hidden";
  };
  const picked: HTMLElement[] = [];
  for (const el of document.body.querySelectorAll<HTMLElement>("*")) {
    if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) continue;
    if (!own(el) || !shown(el)) continue;
    if (picked.some((p) => p.contains(el))) continue;
    picked.push(el);
  }
  const blocks = picked.slice(0, 40).map((el, id) => {
    el.setAttribute("data-ac-id", String(id));
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return { id, text: el.innerText,
      lang: el.closest("[lang]")?.getAttribute("lang") ?? null,
      dir: el.closest("[dir]")?.getAttribute("dir") ?? null,
      direction: cs.direction, fontSize: parseFloat(cs.fontSize),
      families: cs.fontFamily, w: r.width, h: r.height };
  });
  let n = 0;
  for (const el of document.querySelectorAll("img, svg")) {
    if (shown(el)) { el.setAttribute("data-ac-img", String(n++)); }
  }
  return { blocks, domText: document.body.innerText, images: n };
}
