// Shared helpers of the media adapters (R2B-media). A scene block
// draws a canvas over the model's no-script fallback; when it runs, the
// fallback is kept for readers and search but taken out of the picture.
import type { Block } from "@rt/scenes/mount";
import type { Done } from "../core";

/** An order file's path as a full address, read against the page. */
export const href = (p: string): string =>
  new URL(p, document.baseURI).href;

/** The order's files that stand in for the props with no file prop
 * (the assembler writes them as `_files`). */
export interface Files { model?: string; picture?: string; video?: string }

/** The one file of a kind, or a sentence that says it is missing. */
export function need(p: Record<string, any>, kind: keyof Files): string {
  const f = (p["_files"] as Files | undefined)?.[kind];
  if (!f) throw new Error(`this order holds no ${kind} file for it`);
  return href(f);
}

/** "" and unset become undefined, a path becomes an address. */
export const file = (v: unknown): string | undefined =>
  typeof v === "string" && v ? href(v) : undefined;

// The fallback keeps its place and size (so the host is as tall as it
// is without script) and stops showing: the canvas draws over it.
const HIDDEN = "opacity:0;pointer-events:none;user-select:none";
// For a block that adds its own element in the flow (a film): the
// fallback leaves the flow too, so the two are not stacked.
const APART = "position:absolute;inline-size:1px;block-size:1px;"
  + "overflow:hidden;clip-path:inset(50%);white-space:nowrap";

/** Takes the elements of the no-script fallback out of the picture and
 * leaves them in the page, readable to assistive tools. */
export function tuck(kept: Element[], apart = false): () => void {
  const was = kept.map((e) => (e as HTMLElement).style.cssText);
  const css = apart ? APART : HIDDEN;
  kept.forEach((e) => { (e as HTMLElement).style.cssText += `;${css}`; });
  return () => kept.forEach((e, i) => {
    (e as HTMLElement).style.cssText = was[i]!;
  });
}

/** A tall section for a scroll-driven block: `pin` holds the block on
 * screen while the page scrolls past; `pass` lets it scroll by. */
export function section(host: HTMLElement, mode: string): HTMLElement {
  const h = host.getBoundingClientRect().height;
  if (mode !== "pin") {
    if (h < 240) host.style.minBlockSize = "70vh";
    return host;
  }
  const s = document.createElement("section");
  s.style.cssText = "position:relative;block-size:300vh";
  host.replaceWith(s);
  s.append(host);
  host.style.position = "sticky";
  host.style.top = "0";
  host.style.minBlockSize = "100svh";
  return s;
}

/** A block may give up after it settled (a slow device, a lost
 * context): the still it tucked away comes back. */
function untuckOnFallback(block: Block, host: Element | null | undefined,
  back: () => void): () => void {
  if (!host) return () => undefined;
  const watch = new MutationObserver(() => {
    if (block.form() === "static") { back(); watch.disconnect(); }
  });
  watch.observe(host, { attributes: true, attributeFilter: ["data-form"] });
  return () => watch.disconnect();
}

/** Waits for a scene block to settle. A block that fell to its still
 * fallback is reported in words, so the host says "fallback". */
export async function settle(block: Block, kept: Element[],
  extra: () => void = () => undefined): Promise<Done> {
  await block.ready();
  if (block.form() === "static") {
    block.dispose();
    throw new Error(block.reason());
  }
  const back = tuck(kept);
  const later = untuckOnFallback(block, kept[0]?.parentElement, back);
  return { dispose: () => { later(); extra(); block.dispose(); back(); } };
}

/** Waits until the element is within a screen of the view. */
export function near(el: Element) {
  let watch: IntersectionObserver | undefined;
  const seen = new Promise<void>((done) => {
    watch = new IntersectionObserver((all) => {
      if (all.some((e) => e.isIntersecting)) { watch!.disconnect(); done(); }
    }, { rootMargin: "100% 0px" });
    watch.observe(el);
  });
  return { seen, stop: () => watch!.disconnect() };
}

/** Mounts once the host is near: the page's load asks for nothing heavy.
 * What goes wrong later leaves the still and says so on the host. */
export function whenNear(host: HTMLElement,
  run: () => Promise<Done> | Done): Done {
  const wait = near(host);
  let done: Done | undefined, gone = false;
  wait.seen.then(async () => {
    done = await run();
    if (gone) done.dispose?.();
  }).catch((e: unknown) => {
    console.warn(`[mf] kept its still: ${String(e)}`);
    host.setAttribute("data-mf-state", "fallback");
  });
  return { dispose: () => { gone = true; wait.stop(); done?.dispose?.(); } };
}
