// The one page runtime (R2). The assembler bundles it with only the
// adapters of the blocks the page uses. It reads each mount the model
// placed (`data-mf-block` and `data-mf-props`), asks the adapter to
// mount it, and leaves the no-script fallback in place when anything
// fails. No request leaves the page except for the order's own files.
import { detectEnv } from "@rt/capabilities";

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
    await run(host, props, env, shapes[host.getAttribute("data-mf-at")
      ?? ""]);
    note(host, "mounted");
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

export function boot(adapters: Record<string, Adapter>,
  shapes: Record<string, unknown>) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const env = { ...detectEnv(), reducedMotion: reduced };
  (window as any).__mf = { reduced, mounted: 0, total: 0 };
  const hosts = [...document.querySelectorAll<HTMLElement>(
    "[data-mf-block]")];
  const w = (window as any).__mf;
  w.total = hosts.length;
  Promise.all(hosts.map((h) => one(h, adapters, shapes, env))).then(() => {
    w.mounted = hosts.filter((h) =>
      h.getAttribute("data-mf-state") === "mounted").length;
    w.done = true;
  });
}
