// "See it in your space": one <model-viewer> with a poster, and an AR
// button only where the device has an AR path. The poster is always in
// the page, so the block is never empty. The viewer library is not in
// the page head: it is fetched when this block mounts, from a file the
// site hosts itself. Where AR is missing, nothing in the block speaks
// of AR. The still form (less motion, no WebGL, data saver) is a poster
// and, on an iPhone with a USDZ file, a native Quick Look link.
import type { Env } from "../../capabilities";
import {
  arCss, formFor, planAr, sceneViewerUrl, viewerAttrs, words,
  type ArEnv, type ArPlan, type Form, type Lang, type Words,
} from "./button";

export * from "./button";

export type ArState = "still" | "loading" | "viewing" | "ar" | "failed";

export interface ArOptions {
  host: HTMLElement; src: string; poster: string; alt: string; lang: Lang;
  env: Env; arEnv: ArEnv; iosSrc?: string; viewerSrc?: string;
  integrity?: string; scale?: "auto" | "fixed"; placement?: "floor" | "wall";
  settleMs?: number; fallbackUrl?: string;
  /** Brings the viewer in from inside the page's own script (a lazy
   * import of a bundled module), so no second script is ever added. */
  loadViewer?: () => Promise<unknown>;
}
export interface ArHandle {
  form: Form; plan: ArPlan; el: HTMLElement; state(): ArState;
  settled: Promise<ArState>; dispose(): void;
}

const STYLE_ID = "mf-ar-style";
export const VIEWER_SRC = "/vendor/model-viewer.min.js";
type Viewer = HTMLElement & {
  canActivateAR?: boolean;
};

function el<K extends keyof HTMLElementTagNameMap>(d: Document, tag: K,
  cls: string, attrs: Record<string, string> = {}): HTMLElementTagNameMap[K] {
  const e = d.createElement(tag); e.className = cls;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

// Loads the viewer once. A page that already defines it is not asked
// twice; a failed fetch rejects, and the poster stays.
export function loadViewer(doc: Document, url: string,
  integrity?: string): Promise<void> {
  const win = doc.defaultView!;
  if (win.customElements.get("model-viewer")) return Promise.resolve();
  return new Promise<void>((ok, bad) => {
    const s = doc.createElement("script");
    s.type = "module"; s.src = url; s.dataset["mfAr"] = "1";
    if (integrity) { s.integrity = integrity; s.crossOrigin = "anonymous"; }
    s.onerror = () => bad(new Error(`model-viewer not loaded: ${url}`));
    s.onload = () => { void win.customElements.whenDefined("model-viewer")
      .then(() => ok()); };
    doc.head.appendChild(s);
  });
}

/** A poster below the first screen waits; one on it loads at once. */
const loadingOf = (host: HTMLElement): string => {
  const view = host.ownerDocument.defaultView?.innerHeight ?? 0;
  return host.getBoundingClientRect().top < view ? "eager" : "lazy";
};

// The still form: a poster, and one native link when the device has a
// path that needs no viewer. Quick Look wants an anchor holding one
// image, so the poster is that anchor and the button presses it.
function stillBlock(o: ArOptions, plan: ArPlan, w: Words,
  root: HTMLElement): void {
  const d = root.ownerDocument;
  const img = el(d, "img", "",
    { src: o.poster, alt: o.alt, loading: loadingOf(o.host) });
  const box = el(d, "div", "mf-ar__still");
  const ql = plan.modes[0] === "quick-look" && o.iosSrc;
  if (ql) {
    const a = el(d, "a", "", { rel: "ar", href: o.iosSrc! });
    a.appendChild(img); box.appendChild(a); root.appendChild(box);
    const b = el(d, "button", "mf-ar__btn", { type: "button" });
    b.textContent = w.button;
    b.addEventListener("click", () => a.click()); root.appendChild(b);
    return;
  }
  box.appendChild(img); root.appendChild(box);
  if (!plan.modes.includes("scene-viewer")) return;
  const b = el(d, "a", "mf-ar__btn", { href: sceneViewerUrl(o.src, o.alt,
    o.fallbackUrl ?? d.location.href, d.baseURI) });
  b.textContent = w.button; root.appendChild(b);
}

function wireViewer(o: ArOptions, plan: ArPlan, w: Words, form: Form,
  root: HTMLElement, note: HTMLElement) {
  const d = root.ownerDocument;
  // The poster is a plain picture under the viewer, so the block is
  // never empty: before the viewer is defined, and if it never is.
  const floor = el(d, "img", "mf-ar__floor",
    { src: o.poster, alt: o.alt, loading: loadingOf(o.host) });
  root.appendChild(floor);
  const v = d.createElement("model-viewer") as Viewer;
  const spec = { src: o.src, poster: o.poster, alt: o.alt, form, plan,
    iosSrc: o.iosSrc, ...(o.scale ? { scale: o.scale } : {}),
    ...(o.placement ? { placement: o.placement } : {}) };
  for (const [k, a] of Object.entries(viewerAttrs(spec))) v.setAttribute(k, a);
  const btn = el(d, "button", "mf-ar__btn", { slot: "ar-button",
    type: "button", hidden: "" });
  btn.textContent = w.button;
  // No click handler here: the viewer itself starts AR from a press on
  // the element in its ar-button slot, and a second one would open the
  // AR app twice.
  v.appendChild(btn); root.appendChild(v);
  note.textContent = w.loading;
  return { v, btn, floor };
}

export function mountAr(o: ArOptions): ArHandle {
  const d = o.host.ownerDocument, w = words(o.lang);
  const form = formFor(o.env), plan = planAr(o.arEnv);
  if (!d.getElementById(STYLE_ID)) {
    const st = d.createElement("style"); st.id = STYLE_ID;
    st.textContent = arCss(); d.head.appendChild(st);
  }
  const root = el(d, "div", "mf-ar", { "data-form": form,
    dir: o.lang === "ar" ? "rtl" : "ltr", lang: o.lang });
  const note = el(d, "p", "mf-ar__note", { role: "status" });
  let state: ArState = form === "still" ? "still" : "loading";
  let timer: ReturnType<typeof setInterval> | undefined, alive = true;
  let done: (s: ArState) => void = () => undefined;
  const settled = new Promise<ArState>((r) => { done = r; });
  if (form === "still") { stillBlock(o, plan, w, root); done(state); }
  else {
    const { v, btn, floor } = wireViewer(o, plan, w, form, root, note);
    const set = (s: ArState, text: string) => {
      state = s; note.textContent = text; done(s);
      if (s === "failed") { v.remove(); floor.style.visibility = ""; }
    };
    const check = () => {
      if (!alive || state === "failed") return;
      const ar = plan.button && v.canActivateAR === true;
      btn.hidden = !ar; if (ar) set("ar", w.hint);
    };
    v.addEventListener("load", () => {
      if (state !== "loading") return;
      floor.style.visibility = "hidden"; set("viewing", w.hint); check();
      let n = 0; timer = setInterval(() => {
        check(); if (state === "ar" || ++n > 12) clearInterval(timer);
      }, 150);
    });
    v.addEventListener("error", () => { btn.hidden = true;
      set("failed", w.failed); });
    const ready = o.loadViewer ? o.loadViewer().then(() => d.defaultView!
      .customElements.whenDefined("model-viewer")).then(() => undefined)
      : loadViewer(d, o.viewerSrc ?? VIEWER_SRC, o.integrity);
    void ready.catch(() => {
      if (alive) { btn.hidden = true; set("failed", w.failed); }
    });
    setTimeout(() => { if (alive && state === "loading") set("failed",
      w.failed); }, o.settleMs ?? 15000);
  }
  root.appendChild(note); o.host.appendChild(root);
  return { form, plan, el: root, state: () => state, settled,
    dispose() { alive = false; clearInterval(timer); root.remove(); } };
}
