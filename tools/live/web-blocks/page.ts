// The one test page (R1 live proof). The orchestrator calls
// __run(id, props, reduced) once per load; the page patches every draw
// call first so "frames painted" is counted, not assumed.
import { detectEnv } from "@rt/capabilities";
import type { Adapter, Ctx, Done } from "./ctx";
import { WEB_B } from "./adapters-web-b";
import { WEB_A } from "./adapters-web-a";

const w = window as any;
let draws = 0, frames = 0;
const stamps: number[] = [];

function patch(proto: any, names: string[]) {
  for (const n of names) {
    const f = proto?.[n];
    if (typeof f !== "function") continue;
    proto[n] = function (...a: unknown[]) { draws++; return f.apply(this, a); };
  }
}
const GL = ["drawArrays", "drawElements", "drawArraysInstanced",
  "drawElementsInstanced", "drawRangeElements"];
patch(WebGL2RenderingContext.prototype, GL);
patch(WebGLRenderingContext.prototype, GL);
patch(CanvasRenderingContext2D.prototype, ["fillRect", "drawImage", "fill",
  "stroke", "fillText", "putImageData"]);
const raf = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = (cb) => raf((t) => {
  const before = draws;
  cb(t);
  if (draws > before) { frames++; stamps.push(performance.now()); }
});

const ADAPTERS: Record<string, Adapter> = { ...WEB_B, ...WEB_A };
let done: Done | void;

w.__run = async (id: string, p: Record<string, any>, reduced: boolean) => {
  const host = document.createElement("div");
  host.id = "host";
  host.style.cssText = "position:relative;width:480px;height:320px;"
    + "background:#0b1020;color:#fff";
  document.body.style.cssText = "margin:0;background:#0b1020";
  document.body.append(host);
  const env = { ...detectEnv(), reducedMotion: reduced };
  const ctx: Ctx = { host, env, reduced, p };
  const a = ADAPTERS[id];
  if (!a) throw new Error(`no live adapter for ${id}`);
  try { done = await a(ctx); } catch (e: any) {
    throw new Error(String(e.stack ?? e).split("\n").slice(0, 4).join(" | "));
  }
  return { note: (done && done.note) || "" };
};

w.__stats = () => {
  const now = performance.now();
  const host = document.getElementById("host");
  return { draws, frames, late: stamps.filter((t) => t > now - 1000).length,
    canvases: host?.querySelectorAll("canvas").length ?? 0,
    media: host?.querySelectorAll("video,img,svg").length ?? 0,
    kids: host?.childElementCount ?? 0,
    text: Math.max((host?.textContent ?? "").trim().length,
      String(w.__seen ?? "").length) };
};
w.__ready = true;
