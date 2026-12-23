// The craft blocks' shared parts: one style sheet a block, listeners that
// all go away together, the page's own words from the mount's
// attributes, and a still state for reduced motion and low power. Moving
// parts that run by themselves mark the mount data-mf-moves, so the
// shared pause control (../pause.ts) holds them.
import type { Adapter } from "../core";
import { langOf } from "../lang";
import { behind, styleOnce } from "../section/dom";

export const SPRING = "linear(0,.19 8%,.55 18%,.86 29%,1.02 40%,"
  + "1.05 49%,1.02 62%,.996 78%,1)";

const ANY = ":where([data-mfc],[data-mfc-top])";
const BASE = "[data-mfc],[data-mfc-top]{"
  + "--line:color-mix(in srgb,currentColor 9%,"
  + "transparent);--soft:color-mix(in srgb,currentColor 6%,transparent);"
  + `--spring:${SPRING}}`
  + `${ANY} :where(button){font:inherit;color:inherit;`
  + "min-block-size:44px;min-inline-size:44px;cursor:pointer;"
  + "background:var(--soft);border:.5px solid var(--line);"
  + "border-radius:999px;padding:0 18px;transition:scale .12s,"
  + "background-color .2s}"
  + `${ANY} :where(button):hover{background:var(--line)}`
  + `${ANY} :where(button):active{scale:.985}`
  + `${ANY} :where(button):disabled{opacity:.35;cursor:default}`
  + "[data-mfc] :focus-visible,[data-mfc-top] :focus-visible"
  + "{outline:2px solid currentColor;outline-offset:3px}"
  + `${ANY} img{max-inline-size:100%;block-size:auto}`
  + "dialog[data-mfc-top]{border:0;padding:0;color:inherit;font:inherit;"
  + "background:var(--face);max-inline-size:none;max-block-size:none}"
  + "dialog[data-mfc-top]::backdrop{background:color-mix(in srgb,#10131a 62%,"
  + "transparent);backdrop-filter:blur(6px)}"
  + "[data-still] *,[data-still]{animation:none!"
  + "important;transition:none!important;scroll-behavior:auto!important}";

/** A lit face: a radial light from above over the page's own colour. */
export const FACE = "background:radial-gradient(130% 90% at 50% -10%,"
  + "color-mix(in srgb,currentColor 9%,var(--face)),transparent 62%),"
  + "radial-gradient(90% 70% at 100% 110%,color-mix(in srgb,currentColor "
  + "5%,var(--face)),transparent 70%),var(--face);box-shadow:inset 0 1px 0 "
  + "color-mix(in srgb,#f4f6f8 45%,transparent),inset 0 0 0 .5px "
  + "var(--line)";

export interface Craft {
  host: HTMLElement; props: Record<string, any>; rtl: boolean;
  lang: "en" | "ar"; still: boolean; dir: 1 | -1;
  signal: AbortSignal;
  on: (t: EventTarget, type: string, fn: (e: any) => void,
    opts?: AddEventListenerOptions) => void;
  done: (fn: () => void) => void;
  word: (key: string) => string;
  dialog: (cls: string) => HTMLDialogElement;
}

export function el<K extends keyof HTMLElementTagNameMap>(tag: K,
  attrs: Record<string, string> = {}, ...kids: (Node | string)[]):
  HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...kids);
  return node;
}

export const all = (root: ParentNode, sel: string): HTMLElement[] =>
  [...root.querySelectorAll<HTMLElement>(sel)];
export const own = (host: Element): HTMLElement[] =>
  [...host.children].filter((c) => !c.matches("style,script,canvas")) as
  HTMLElement[];
export const clamp = (n: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, n));

/** Slides `node` from the box it had (`from`) to the box it has now. */
export function fly(c: Craft, node: HTMLElement, from: DOMRect,
  ms = 520): void {
  if (c.still) return;
  const to = node.getBoundingClientRect();
  if (!to.width || !from.width) return;
  node.animate([{ transformOrigin: "0 0", transform:
    `translate(${from.x - to.x}px,${from.y - to.y}px) `
    + `scale(${from.width / to.width},${from.height / to.height})` },
  { transformOrigin: "0 0", transform: "none" }],
  { duration: ms, easing: SPRING });
}

/** A horizontal drag: `move` while held, `end` with the distance. */
export function drag(c: Craft, node: HTMLElement,
  move: (dx: number, dy: number) => void,
  end: (dx: number, dy: number) => void): void {
  let at: [number, number] | null = null;
  const by = (e: PointerEvent): [number, number] =>
    [e.clientX - at![0], e.clientY - at![1]];
  c.on(node, "pointerdown", (e) => {
    if (e.button) return;
    at = [e.clientX, e.clientY];
  });
  c.on(window, "pointermove", (e) => at && move(...by(e)));
  c.on(window, "pointerup", (e) => {
    if (!at) return;
    const d = by(e); at = null; end(...d);
  });
  c.on(window, "pointercancel", () => { if (at) { at = null; end(0, 0); } });
  c.on(node, "dragstart", (e) => e.preventDefault());
}

/** Runs `run` once, the first time `node` is well in view. */
export function seen(c: Craft, node: Element, run: () => void,
  share = 0.35): void {
  if (!("IntersectionObserver" in window)) return run();
  const io = new IntersectionObserver((hits) => {
    if (!hits.some((h) => h.isIntersecting)) return;
    io.disconnect(); run();
  }, { threshold: share });
  io.observe(node);
  c.done(() => io.disconnect());
}

/** Calls `run` with how far the page has scrolled past `node` (0..1),
 * once a frame at most. */
export function onScroll(c: Craft, run: () => void): void {
  let due = false;
  const later = (): void => {
    if (due) return;
    due = true;
    requestAnimationFrame(() => { due = false; run(); });
  };
  c.on(window, "scroll", later, { passive: true });
  c.on(window, "resize", later, { passive: true });
  run();
}

export function craft(id: string, css: string,
  run: (c: Craft) => void): Adapter {
  return (host, props, env) => {
    styleOnce("mfc-base", BASE);
    styleOnce(id, css);
    const stop = new AbortController();
    const ends: (() => void)[] = [];
    const lang = langOf(host);
    const rtl = getComputedStyle(host).direction === "rtl";
    const still = !!(env.reducedMotion || env.lowMemory || env.saveData);
    const face = behind(host);
    // a dialog is marked apart: the block's own layout is not for it
    const mark = (n: HTMLElement, as = "data-mfc"): void => {
      n.setAttribute(as, id);
      n.style.setProperty("--face", face);
      if (still) n.setAttribute("data-still", "");
    };
    mark(host);
    run({ host, props, rtl, lang, still, dir: rtl ? -1 : 1,
      signal: stop.signal,
      on: (t, type, fn, opts) => t.addEventListener(type, fn,
        { ...opts, signal: stop.signal }),
      done: (fn) => ends.push(fn),
      word: (k) => host.getAttribute(`data-${k}`) ?? "",
      dialog: (cls) => {
        const d = el("dialog", { class: cls, lang,
          dir: rtl ? "rtl" : "ltr" });
        mark(d, "data-mfc-top");
        d.style.color = getComputedStyle(host).color;
        d.style.fontFamily = getComputedStyle(host).fontFamily;
        host.append(d);
        ends.push(() => { if (d.open) d.close(); d.remove(); });
        return d;
      } });
    return { dispose: () => { stop.abort();
      ends.splice(0).reverse().forEach((f) => f());
      host.removeAttribute("data-mfc"); } };
  };
}
