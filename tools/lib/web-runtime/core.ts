// The one page runtime (R2). The assembler bundles it with only the
// adapters of the blocks the page uses. It reads each mount the model
// placed (`data-mf-block` and `data-mf-props`), asks the adapter to
// mount it, and leaves the no-script fallback in place when anything
// fails. No request leaves the page except for the order's own files.
import { detectEnv } from "@rt/capabilities";
// the pause control comes with a page only when a block on it can move
import type * as Pause from "./pause";

export interface Done { dispose?: () => void }
export type Adapter = (host: HTMLElement, props: Record<string, any>,
  env: any, shape?: any) => Promise<Done | void> | Done | void;

const note = (host: HTMLElement, state: string, why = "") => {
  host.setAttribute("data-mf-state", state);
  if (why) host.setAttribute("data-mf-why", why.slice(0, 120));
};

async function one(host: HTMLElement, adapters: Record<string, Adapter>,
  shapes: Record<string, unknown>, env: any) {
  const id = host.getAttribute("data-mf-block") ?? "";
  const run = adapters[id];
  if (!run) return note(host, "fallback", "no adapter");
  try {
    const props = JSON.parse(host.getAttribute("data-mf-props") || "{}");
    host.style.position ||= "relative";
    host.style.isolation = "isolate";
    const done = await run(host, props, env,
      shapes[host.getAttribute("data-mf-at") ?? ""]);
    note(host, "mounted");
    return done;
  } catch (e: any) {
    console.warn(`[mf] ${id} kept its fallback: ${e?.message ?? e}`);
    note(host, "fallback", String(e?.message ?? e));
  }
}

/** A canvas that sits behind the fallback content of its host. */
export function layer(host: HTMLElement): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:absolute;inset:0;z-index:-1;width:100%;"
    + "height:100%;pointer-events:none";
  host.prepend(cv);
  return cv;
}

/** What a visitor can act on stays above the canvases the blocks add
 * to their hosts (W-WEB-FIX-SITE, item 4): a canvas a block draws is
 * never laid over a link or a button. */
const ABOVE = "[data-mf-block] :is(a[href],button,input,select,textarea,"
  + "summary){position:relative;z-index:1}";

function stack() {
  if (document.querySelector("style[data-mf-stack]")) return;
  const s = document.createElement("style");
  s.setAttribute("data-mf-stack", "");
  s.textContent = ABOVE;
  document.head.append(s);
}

export function boot(adapters: Record<string, Adapter>,
  shapes: Record<string, unknown>, words: Pause.Words = {},
  pause?: typeof Pause) {
  pause?.installPause();
  stack();
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  const w = (window as any).__mf = { reduced: query.matches, mounted: 0,
    total: 0, remounts: 0, done: false };
  const hosts = [...document.querySelectorAll<HTMLElement>(
    "[data-mf-block]")];
  w.total = hosts.length;
  const live = new Map<HTMLElement, Done | void>();
  // the words each host holds before any script: the page's own
  const first = new Map(hosts.map((h) => [h, [...h.childNodes].map(
    (n) => n.cloneNode(true))]));
  const start = (reduced: boolean) => {
    const env = { ...detectEnv(), reducedMotion: reduced };
    w.reduced = reduced; w.done = false;
    return Promise.all(hosts.map(async (h) => {
      live.set(h, await one(h, adapters, shapes, env));
    })).then(() => {
      w.mounted = hosts.filter((h) =>
        h.getAttribute("data-mf-state") === "mounted").length;
      w.done = true;
      // whatever moves by itself gets the visitor's pause control
      pause?.pauseControl(!reduced && pause.anythingMoves(hosts), words,
        hosts);
    });
  };
  // a change made after mount (the visitor's own setting) is followed:
  // each block is put away and mounted again with the new setting
  query.addEventListener?.("change", (e) => {
    for (const h of hosts) {
      try { live.get(h)?.dispose?.(); } catch { /* it is mounted again */ }
      // what a block added (a canvas) goes with the old mount
      h.replaceChildren(...first.get(h)!.map((n) => n.cloneNode(true)));
    }
    w.remounts += 1;
    void start(e.matches);
  });
  void start(query.matches);
}
