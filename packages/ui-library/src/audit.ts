// A small browser audit in the spirit of axe: names, ids, references,
// headings, target size and text contrast. It runs in a real DOM
// (a page, or Playwright's page.evaluate); no dependency needed.
export type MarketingIssue = { rule: string; where: string;
  detail: string };

const INTERACTIVE = "a[href],button,select,textarea,input:not([type=hidden]),"
  + "[role=tab],[role=button],[role=link],summary";

const where = (el: Element): string => {
  const id = el.id ? `#${el.id}` : "";
  const cls = typeof el.className === "string" && el.className
    ? `.${el.className.split(" ")[0]}` : "";
  return `${el.tagName.toLowerCase()}${id}${cls}`;
};

const hidden = (el: Element): boolean => {
  for (let n: Element | null = el; n; n = n.parentElement) {
    const s = getComputedStyle(n);
    if (s.display === "none" || s.visibility === "hidden") return true;
  }
  return false;
};

function textOf(el: Element): string {
  let out = "";
  el.childNodes.forEach((n) => {
    if (n.nodeType === 3) out += n.textContent ?? "";
    else if (n instanceof Element && n.getAttribute("aria-hidden") !== "true"
      && !hidden(n) || (n instanceof Element && n.classList.contains("mf-sr")))
      out += ` ${textOf(n)} `;
  });
  return out.replace(/\s+/g, " ").trim();
}

function nameOf(el: Element): string {
  const by = el.getAttribute("aria-labelledby");
  if (by) return by.split(" ").map((i) => {
    const t = document.getElementById(i);
    return t ? textOf(t) : "";
  }).join(" ").trim();
  const al = el.getAttribute("aria-label");
  if (al) return al.trim();
  if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement
    || el instanceof HTMLTextAreaElement) {
    const l = [...(el.labels ?? [])].map(textOf).join(" ").trim();
    if (l) return l;
  }
  return textOf(el) || (el.getAttribute("title") ?? "");
}

function names(root: Element, out: MarketingIssue[]): void {
  root.querySelectorAll(INTERACTIVE).forEach((el) => {
    if (hidden(el) || el.getAttribute("aria-hidden") === "true") return;
    if (!nameOf(el)) out.push({ rule: "name", where: where(el),
      detail: "interactive element has no accessible name" });
  });
  root.querySelectorAll("svg").forEach((el) => {
    const ok = el.getAttribute("aria-hidden") === "true"
      || (el.getAttribute("role") === "img" && nameOf(el))
      || el.closest("[aria-hidden=true]");
    if (!ok) out.push({ rule: "svg", where: where(el),
      detail: "svg is neither hidden nor a named image" });
  });
}

function refs(root: Element, out: MarketingIssue[]): void {
  const seen = new Set<string>();
  root.querySelectorAll("[id]").forEach((el) => {
    if (seen.has(el.id)) out.push({ rule: "id", where: where(el),
      detail: `duplicate id ${el.id}` });
    seen.add(el.id);
  });
  for (const a of ["aria-labelledby", "aria-controls", "aria-describedby"])
    root.querySelectorAll(`[${a}]`).forEach((el) => {
      for (const id of el.getAttribute(a)!.split(" ")) {
        if (!document.getElementById(id)) out.push({ rule: "ref",
          where: where(el), detail: `${a} points at missing #${id}` });
      }
    });
}

function headings(root: Element, out: MarketingIssue[]): void {
  let last = 0;
  root.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach((h) => {
    const n = Number(h.tagName[1]);
    if (!textOf(h) && !h.getAttribute("aria-label")?.trim())
      out.push({ rule: "heading", where: where(h),
      detail: "empty heading" });
    if (last && n > last + 1) out.push({ rule: "heading", where: where(h),
      detail: `level jumps from ${last} to ${n}` });
    last = n;
  });
}

function target(el: Element): DOMRect {
  if (el instanceof HTMLInputElement
    && (el.type === "checkbox" || el.type === "radio")) {
    const l = el.closest("label");
    if (l) return l.getBoundingClientRect();
  }
  return el.getBoundingClientRect();
}

function sizes(root: Element, out: MarketingIssue[]): void {
  root.querySelectorAll(INTERACTIVE).forEach((el) => {
    if (hidden(el)) return;
    const r = target(el);
    if (r.width < 43.5 || r.height < 43.5) out.push({ rule: "target",
      where: where(el), detail: `${Math.round(r.width)}x${
        Math.round(r.height)}px is under 44px` });
  });
}

let ctx2d: CanvasRenderingContext2D | null = null;
function canvas(): CanvasRenderingContext2D {
  if (!ctx2d) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    ctx2d = cv.getContext("2d", { willReadFrequently: true })!;
  }
  return ctx2d;
}
function rgba(css: string): number[] {
  const ctx = canvas();
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = "#000"; ctx.fillStyle = css;
  ctx.fillRect(0, 0, 1, 1);
  const d = ctx.getImageData(0, 0, 1, 1).data;
  return [d[0]!, d[1]!, d[2]!, d[3]! / 255];
}
const lum = (c: number[]) => {
  const f = (v: number) => { const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!);
};

function backdrop(el: Element): number[] {
  for (let n: Element | null = el; n; n = n.parentElement) {
    const c = rgba(getComputedStyle(n).backgroundColor);
    if (c[3]! > 0.98) return c;
  }
  return [255, 255, 255, 1];
}

function contrast(root: Element, out: MarketingIssue[]): void {
  const done = new Set<Element>();
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    const el = t.parentElement;
    if (!el || done.has(el) || !t.textContent?.trim() || hidden(el)
      || el.closest("[aria-hidden=true],svg,.mf-sr")) continue;
    done.add(el);
    const s = getComputedStyle(el);
    const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize)
      >= 18.66 && Number(s.fontWeight) >= 700);
    const [a, b] = [lum(rgba(s.color)), lum(backdrop(el))];
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (ratio < (big ? 3 : 4.5)) out.push({ rule: "contrast",
      where: where(el), detail: `${ratio.toFixed(2)}:1 on "${
        t.textContent.trim().slice(0, 24)}"` });
  }
}

/** Run every check on one element. Returns the problems found. */
export function marketingAudit(root: Element): MarketingIssue[] {
  const out: MarketingIssue[] = [];
  names(root, out); refs(root, out); headings(root, out);
  sizes(root, out); contrast(root, out);
  return out;
}
