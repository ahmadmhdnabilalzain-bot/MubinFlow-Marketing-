// Runs inside the page: finds the Arabic blocks and what shows them.
export type Block = {
  id: number; text: string; lang: string | null; dir: string | null;
  direction: string; fontSize: number; families: string;
  w: number; h: number;
  /** A control (select, option, input, textarea): read from the DOM. */
  form: boolean;
  /** Placed outside the page until something focuses it. */
  off: boolean; focusable: boolean;
};

export type ScanResult = {
  blocks: Block[]; domText: string; images: number;
  /** Blocks found beyond the cap, left unread. */
  cut: number;
};

export type ScanOptions = { max: number };

/** Source of the in-page scan, passed to page.evaluate. */
export function scanPage(o: ScanOptions): ScanResult {
  const AR = /[ء-يٮ-ۓ]/;
  const FORM = ["SELECT", "OPTION", "OPTGROUP", "INPUT", "TEXTAREA"];
  const own = (el: Element) => [...el.childNodes].some(
    (n) => n.nodeType === 3 && AR.test(n.textContent ?? ""));
  const shown = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0
      && getComputedStyle(el).visibility !== "hidden";
  };
  const attrText = (el: Element) => (el.getAttribute("placeholder")
    ?? el.getAttribute("value") ?? "");
  const pick = (el: Element) => {
    if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) return false;
    if (el.tagName === "OPTION") return own(el);
    if (el.tagName === "INPUT") return AR.test(attrText(el));
    return own(el) && shown(el);
  };
  const picked: Element[] = [];
  for (const el of document.body.querySelectorAll("*")) {
    if (!pick(el) || picked.some((p) => p.contains(el))) continue;
    picked.push(el);
  }
  const FOCUS = "a[href],button,input,select,textarea,[tabindex]";
  const blocks = picked.slice(0, o.max).map((el, id) => {
    el.setAttribute("data-ac-id", String(id));
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const form = FORM.includes(el.tagName);
    // SVG elements have no innerText: use textContent there.
    const text = form && el.tagName === "INPUT" ? attrText(el)
      : (el as HTMLElement).innerText ?? el.textContent ?? "";
    return { id, text, form,
      lang: el.closest("[lang]")?.getAttribute("lang") ?? null,
      dir: el.closest("[dir]")?.getAttribute("dir") ?? null,
      direction: cs.direction, fontSize: parseFloat(cs.fontSize),
      families: cs.fontFamily, w: r.width, h: r.height,
      off: !form && (r.right + scrollX <= 0 || r.bottom + scrollY <= 0),
      focusable: el.matches(FOCUS) };
  });
  let n = 0;
  for (const el of document.querySelectorAll("img, svg")) {
    if (shown(el)) { el.setAttribute("data-ac-img", String(n++)); }
  }
  return { blocks, domText: document.body.innerText, images: n,
    cut: Math.max(0, picked.length - o.max) };
}
