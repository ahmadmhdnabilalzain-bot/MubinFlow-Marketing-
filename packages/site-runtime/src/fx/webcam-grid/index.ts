// A camera drawn as a grid of squares, with a reflection. The camera
// starts only on a real click of the button (see consent.ts); until
// then, and when the visitor says no, a still picture shows. No frame
// is recorded, stored or sent: each one is reduced to cells, drawn and
// replaced. The tracks stop on turn-off, on leaving the page and when
// the tab is hidden. With reduced motion one picture is taken, then the
// camera stops.
import type { Env } from "../../capabilities";
import { frameLoop, makeBudget } from "../../interact/budget";
import type { Store } from "../../consent";
import type { Lang } from "./texts";
import { createCameraGate, type CameraState } from "./consent";
import { cellPx, drawGrid, gridFor, quantise, resampleCells, sampleGrid,
  type Cells,
  type GridSpec } from "./grid";
import { stillCells } from "./still";
import { textsFor, type CamTexts } from "./texts";
import { WEBCAM_GRID_CSS } from "./css";

export type ViewState = CameraState | "snapshot";
export interface WebcamGridOptions {
  env: Env; lang?: Lang; store?: Store;
  media?: Pick<MediaDevices, "getUserMedia"> | null;
}
export interface WebcamGrid {
  readonly canvas: HTMLCanvasElement;
  readonly button: HTMLButtonElement;
  state(): ViewState;
  frames(): number;
  stop(): void;
  destroy(): void;
}

function injectCss(doc: Document): void {
  if (doc.querySelector("style[data-wcg]")) return;
  const s = doc.createElement("style");
  s.dataset["wcg"] = ""; s.textContent = WEBCAM_GRID_CSS;
  doc.head.append(s);
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string,
  parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  parent?.append(e);
  return e;
}

export function mountWebcamGrid(host: HTMLElement,
  o: WebcamGridOptions): WebcamGrid {
  const t: CamTexts = textsFor(o.lang ?? "en");
  injectCss(document);
  const root = el("div", "wcg", host);
  root.dir = t.dir;
  const view = el("div", "wcg__view", root);
  const canvas = el("canvas", "wcg__canvas", view);
  canvas.setAttribute("role", "img");
  const video = el("video", "wcg__video", view);
  video.muted = true; video.playsInline = true;
  video.setAttribute("aria-hidden", "true");
  const button = el("button", "wcg__btn", root);
  button.type = "button";
  const status = el("p", "wcg__status", root);
  status.setAttribute("role", "status");
  el("p", "wcg__note", root).textContent = t.note;

  const gate = createCameraGate({
    ...(o.media !== undefined ? { media: o.media } : {}),
    ...(o.store ? { store: o.store } : {}) });
  const small = document.createElement("canvas");
  const sctx = small.getContext("2d", { willReadFrequently: true })!;
  const ctx = canvas.getContext("2d")!;
  let spec: GridSpec = { cols: 8, rows: 6 };
  let cells: Cells = new Uint8ClampedArray(0);
  let view$: ViewState = "idle", frames = 0, loop: (() => void) | null = null;

  const size = () => ({ w: canvas.width, h: canvas.height });
  const draw = () => drawGrid(ctx, cells, spec, size(),
    { reflect: true, gap: Math.max(1, canvas.width / 400) });
  const showStill = () => { cells = stillCells(spec); draw(); };
  const words: Record<ViewState, string> = {
    idle: t.idle, asking: t.asking, live: t.live, snapshot: t.snapshot,
    denied: t.denied, unavailable: t.unavailable };
  function render(s: ViewState) {
    view$ = s;
    const live = s === "live";
    status.textContent = words[s];
    button.textContent = live ? t.off : s === "snapshot" ? t.again : t.on;
    button.disabled = s === "asking";
    canvas.setAttribute("aria-label", live || s === "snapshot" ?
      t.label : t.stillLabel);
    if (!live && s !== "snapshot" && s !== "asking") showStill();
  }
  function fit() {
    const w = Math.max(160, Math.round(view.clientWidth || 320));
    const dpr = Math.min(2, o.env.dpr || 1);
    const next = gridFor(w, cellPx({ ...o.env, width: w }));
    if (cells.length) cells = resampleCells(cells, spec, next);
    spec = next;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(w * 0.75 * dpr);
    small.width = spec.cols; small.height = spec.rows;
    sctx.imageSmoothingQuality = "high";
    if (view$ === "live" || view$ === "snapshot") draw(); else showStill();
  }

  function frame(): boolean {
    if (video.readyState < 2 || video.videoWidth === 0) return true;
    sctx.drawImage(video, 0, 0, spec.cols, spec.rows);
    const px = sctx.getImageData(0, 0, spec.cols, spec.rows).data;
    cells = quantise(sampleGrid(px, spec.cols, spec.rows, spec), 8);
    draw(); frames++;
    if (!o.env.reducedMotion) return true;
    snapshot();
    return false;
  }
  function snapshot() {
    view$ = "snapshot";
    release();
    render("snapshot");
  }
  function release() {
    loop?.(); loop = null;
    gate.stop();
    video.srcObject = null;
  }
  async function start(stream: MediaStream) {
    video.srcObject = stream;
    try { await video.play(); } catch { /* frames still arrive */ }
    if (gate.state() !== "live") return;
    loop = frameLoop(frame, makeBudget(12));
  }
  gate.subscribe((s) => {
    if (s === "live") { render("live"); return; }
    if (s === "idle" && view$ === "snapshot") return;
    if (s === "idle") { loop?.(); loop = null; video.srcObject = null; }
    render(s);
  });
  button.addEventListener("click", (ev) => {
    if (gate.state() === "live") { release(); return; }
    void gate.request(ev).then((s) => { if (s) void start(s); });
  });
  const leave = () => release();
  const hidden = () => { if (document.hidden) release(); };
  addEventListener("pagehide", leave);
  document.addEventListener("visibilitychange", hidden);
  const ro = typeof ResizeObserver === "undefined" ? null :
    new ResizeObserver(() => fit());
  ro?.observe(view);
  fit(); render("idle");

  return {
    canvas, button, state: () => view$, frames: () => frames, stop: release,
    destroy() {
      release(); gate.dispose(); ro?.disconnect();
      removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", hidden);
      root.remove();
    },
  };
}

export { createCameraGate, CAMERA_CONSTRAINTS, isDenial }
  from "./consent";
export { drawGrid, gridFor, quantise, reflectionAlpha, resampleCells,
  sampleGrid }
  from "./grid";
export { stillCells } from "./still";
export { AR, EN, textsFor } from "./texts";
