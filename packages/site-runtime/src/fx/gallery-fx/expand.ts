// Expand: a picture opens larger in a dialog, moving from where it
// sits to where it lands (FLIP: First, Last, Invert, Play). The page
// behind is made inert while it is open. Escape, the close button or
// a click outside closes it and focus returns to the control that
// opened it. The picture in the dialog is a copy with its alt text.
import { markReady, reserve, unmark } from "./reserve";

export interface Box { x: number; y: number; w: number; h: number }
export interface Flip { dx: number; dy: number; sx: number; sy: number }
export interface ExpandOptions { selector?: string; duration?: number;
  closeLabel?: string }
export interface Expand { open: (item: HTMLElement) => void;
  close: () => Promise<void>; isOpen: () => boolean; dispose: () => void }

/** The move from the last box back to the first (the invert step). */
export function flipDelta(first: Box, last: Box): Flip {
  return { dx: first.x - last.x, dy: first.y - last.y,
    sx: first.w / last.w, sy: first.h / last.h };
}
export const flipTransform = (d: Flip): string =>
  `translate(${d.dx}px, ${d.dy}px) scale(${d.sx}, ${d.sy})`;

/** Largest box with the picture's ratio inside the viewport margin. */
export function fitBox(ratio: number, vw: number, vh: number,
  margin = 0.9): Box {
  let w = vw * margin, h = w * ratio;
  if (h > vh * margin) { h = vh * margin; w = h / ratio; }
  return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
}

const rectOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};

// The dialog styles itself, so it works on any page; a page rule with
// a class of its own still wins (`:where` adds no weight).
const CSS = ":where(.fx-stage){position:fixed;inset:0;z-index:2147483000;" +
  "background:rgba(8,8,10,.9)}:where(.fx-stage figure){color:#f4f6f8}" +
  ":where(.fx-close){position:fixed;inset-block-start:12px;" +
  "inset-inline-end:12px;min-inline-size:44px;min-block-size:44px;" +
  "font:inherit;cursor:pointer}";

function ensureCss(doc: Document): void {
  if (doc.querySelector("style[data-fx-stage]")) return;
  const s = doc.createElement("style");
  s.dataset["fxStage"] = "";
  s.textContent = CSS;
  doc.head.append(s);
}

export function mountExpand(root: HTMLElement, env: { reducedMotion: boolean },
  o: ExpandOptions = {}): Expand {
  const doc = root.ownerDocument, dur = o.duration ?? 320;
  const sel = o.selector ?? "button";
  let stage: HTMLElement | null = null, opener: HTMLElement | null = null;
  let source: HTMLElement | null = null, busy = false;
  const play = (el: Element, from: Flip | null, to: Flip | null) => {
    if (env.reducedMotion || !el.animate) return Promise.resolve();
    const a = [from ? flipTransform(from) : "none",
      to ? flipTransform(to) : "none"];
    return el.animate({ transform: a },
      { duration: dur, easing: "cubic-bezier(.2,.7,.2,1)" }).finished
      .then(() => undefined, () => undefined);
  };
  const open = (item: HTMLElement): void => {
    const img = item.querySelector("img");
    if (stage || !img) return;
    opener = (item.querySelector(sel) as HTMLElement | null) ?? item;
    source = img;
    const first = rectOf(img);
    ensureCss(doc);
    stage = build(doc, img, o.closeLabel ?? "Close", () => void close());
    doc.body.append(stage);
    (root as HTMLElement & { inert: boolean }).inert = true;
    const fig = stage.querySelector("figure") as HTMLElement;
    const last = fit(fig, img, doc);
    stage.dataset.state = "open";
    void play(fig, flipDelta(first, last), null);
    (stage.querySelector("button") as HTMLElement).focus();
  };
  const close = async () => {
    if (!stage || busy) return;
    busy = true;
    const fig = stage.querySelector("figure") as HTMLElement;
    const back = flipDelta(rectOf(source!), rectOf(fig));
    await play(fig, null, back);
    busy = false;
    if (!stage) return;   // disposed while it was closing
    stage.remove(); stage = null;
    (root as HTMLElement & { inert: boolean }).inert = false;
    opener?.focus();
  };
  const onClick = (e: Event) => {
    const hit = (e.target as Element).closest(sel);
    const item = hit?.closest("[data-fx-item]") ?? hit?.parentElement;
    if (hit && item && root.contains(item)) open(item as HTMLElement);
  };
  const onKey = (e: KeyboardEvent) => {
    if (!stage) return;
    if (e.key === "Escape") { e.preventDefault(); void close(); }
    if (e.key === "Tab") {
      e.preventDefault(); stage.querySelector("button")!.focus();
    }
  };
  const unreserve = reserve(root); markReady(root);
  root.addEventListener("click", onClick);
  doc.addEventListener("keydown", onKey);
  return { open, close, isOpen: () => stage !== null, dispose() {
    root.removeEventListener("click", onClick);
    doc.removeEventListener("keydown", onKey);
    stage?.remove(); stage = null; unmark(root); unreserve();
    (root as HTMLElement & { inert: boolean }).inert = false;
  } };
}

function build(doc: Document, img: HTMLImageElement, label: string,
  onClose: () => void): HTMLElement {
  const st = doc.createElement("div");
  st.className = "fx-stage"; st.setAttribute("role", "dialog");
  st.setAttribute("aria-modal", "true");
  st.setAttribute("aria-label", img.alt);
  const fig = doc.createElement("figure");
  const big = img.cloneNode(true) as HTMLImageElement;
  big.removeAttribute("loading");
  big.style.cssText = "display:block;width:100%;height:auto";
  fig.append(big);
  const cap = img.closest("li,figure")?.querySelector("figcaption");
  if (cap) fig.append(cap.cloneNode(true));
  const x = doc.createElement("button");
  x.type = "button"; x.className = "fx-close"; x.textContent = label;
  x.addEventListener("click", onClose);
  st.append(fig, x);
  st.addEventListener("click", (e) => { if (e.target === st) onClose(); });
  return st;
}

function fit(fig: HTMLElement, img: HTMLImageElement, doc: Document): Box {
  const w = Number(img.getAttribute("width")) || img.clientWidth || 1;
  const h = Number(img.getAttribute("height")) || img.clientHeight || 1;
  const win = doc.defaultView!;
  const b = fitBox(h / w, win.innerWidth, win.innerHeight);
  Object.assign(fig.style, { position: "fixed", margin: "0",
    left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px` });
  return rectOf(fig);
}
