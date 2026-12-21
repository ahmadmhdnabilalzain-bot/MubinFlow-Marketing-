// A nav whose highlight stretches like liquid between items. Two
// blobs chase the target at different speeds and an SVG goo filter
// merges them. Without filter support, or with reduced motion, one
// plain pill moves (or just jumps) instead; nothing else changes.
// Offsets are physical, so a right-to-left row needs no change.
import type { Env } from "../../capabilities";
import { ensureStyle, isRtl, itemsOf, wireKeys } from "./common";

export type GooMode = "goo" | "plain";
export interface GooChoice { mode: GooMode; animate: boolean }
export interface Gooey {
  mode: GooMode;
  animate: boolean;
  to: (i: number) => void;
  dispose: () => void;
}
export interface GooeyOptions { blur?: number; id?: string }

export function gooeyChoice(env: Env, filterOk: boolean): GooChoice {
  const animate = !env.reducedMotion;
  return { mode: animate && filterOk ? "goo" : "plain", animate };
}

export function filterSupported(win: Window = window): boolean {
  const css = (win as unknown as { CSS?: typeof CSS }).CSS;
  try { return !!css?.supports?.("filter", "url(#a)"); }
  catch { return false; }
}

// The goo filter: blur, then push alpha to hard edges.
export function gooeySvg(id: string, blur = 9): string {
  return `<svg width="0" height="0" aria-hidden="true" ` +
    `style="position:absolute"><filter id="${id}">` +
    `<feGaussianBlur in="SourceGraphic" stdDeviation="${blur}"/>` +
    `<feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 ` +
    `0 0 0 20 -8"/></filter></svg>`;
}

function blob(layer: HTMLElement, ms: number, animate: boolean) {
  const b = layer.ownerDocument.createElement("div");
  b.className = "nf-goo-blob";
  b.style.transition = animate ?
    `transform ${ms}ms cubic-bezier(.3,.9,.3,1), ` +
    `width ${ms}ms ease, height ${ms}ms ease` : "none";
  layer.appendChild(b);
  return b;
}

function place(b: HTMLElement, it: HTMLElement): void {
  b.style.width = `${it.offsetWidth}px`;
  b.style.height = `${it.offsetHeight}px`;
  b.style.transform = `translate(${it.offsetLeft}px,${it.offsetTop}px)`;
}

interface Layer { layer: HTMLElement; holder: HTMLElement;
  blobs: HTMLElement[] }

function buildLayer(nav: HTMLElement, c: GooChoice, o: GooeyOptions,
  id: string): Layer {
  const doc = nav.ownerDocument;
  const holder = doc.createElement("div");
  if (c.mode === "goo") {
    holder.innerHTML = gooeySvg(id, o.blur);
    nav.appendChild(holder);
  }
  if (getComputedStyle(nav).position === "static") {
    nav.style.position = "relative";
  }
  const layer = doc.createElement("div");
  layer.className = "nf-goo-layer";
  layer.setAttribute("aria-hidden", "true");
  if (c.mode === "goo") layer.style.filter = `url(#${id})`;
  nav.insertBefore(layer, nav.firstChild);
  const blobs = [blob(layer, 240, c.animate)];
  if (c.mode === "goo") blobs.push(blob(layer, 520, c.animate));
  return { layer, holder, blobs };
}

export function mountGooey(nav: HTMLElement, env: Env,
  o: GooeyOptions = {}): Gooey {
  const doc = nav.ownerDocument;
  const c = gooeyChoice(env, filterSupported(doc.defaultView ?? window));
  ensureStyle(doc);
  const items = itemsOf(nav);
  const id = o.id ?? `nf-goo-${Math.floor(Math.random() * 1e6)}`;
  const navPos = nav.style.position;
  const { layer, holder, blobs } = buildLayer(nav, c, o, id);
  const kept = items.map((el) => [el.style.position, el.style.zIndex]);
  items.forEach((el) => {
    el.style.position = "relative"; el.style.zIndex = "1";
  });
  let at = Math.max(0, items.findIndex(
    (el) => el.getAttribute("aria-current") === "page"));
  let shown = at;
  const to = (i: number) => {
    const it = items[i];
    if (it) { shown = i; blobs.forEach((b) => place(b, it)); }
  };
  const idx = (e: Event) => items.indexOf(e.currentTarget as HTMLElement);
  const home = () => to(at);
  const off: Array<() => void> = [wireKeys(nav, items, () => isRtl(nav))];
  const on = (t: EventTarget, n: string, f: EventListener) => {
    t.addEventListener(n, f);
    off.push(() => t.removeEventListener(n, f));
  };
  items.forEach((el) => {
    on(el, "pointerenter", (e) => to(idx(e)));
    on(el, "focus", (e) => to(idx(e)));
    on(el, "click", (e) => { at = idx(e); });
  });
  on(nav, "pointerleave", home);
  on(nav, "focusout", home);
  home();
  // Widths move with the window and with late fonts: place it again.
  const ro = typeof ResizeObserver === "undefined" ? null :
    new ResizeObserver(() => to(shown));
  ro?.observe(nav);
  return {
    mode: c.mode, animate: c.animate, to,
    dispose() {
      off.forEach((f) => f()); ro?.disconnect();
      layer.remove(); holder.remove();
      items.forEach((el, i) => {
        el.style.position = kept[i]![0]!; el.style.zIndex = kept[i]![1]!;
      });
      nav.style.position = navPos;
    },
  };
}
