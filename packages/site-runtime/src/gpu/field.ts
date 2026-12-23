// The particle field, mounted into an element. It tries WebGPU, then
// WebGL2, then settles on the poster, and logs each step. A rung that
// throws, or loses its device, hands over to the next one.
import {
  nextFrame,
} from "../../../../tools/lib/governor.mjs";
import { detectEnv, type Env } from "../capabilities";
import { disableFromSearch, plan } from "./ladder";
import { drive, type Drive } from "./loop";
import { posterSvg } from "./poster";
import type { Disable, LogEntry, Rung, Runner, Start } from "./types";
import { startWebgl2 } from "./webgl2";
import { startWebgpu } from "./webgpu";

export interface Counts { full: number; phone: number }
export interface FieldOptions {
  disable?: Disable;                       // default: from the URL
  counts?: Partial<Record<"webgpu" | "webgl2", Counts>>;
  starts?: Partial<Record<"webgpu" | "webgl2", Start>>;  // for tests
  onLog?: (e: LogEntry) => void;
}
export interface Field {
  rung(): Rung;
  log(): LogEntry[];
  ready(): Promise<void>;
  frames(): number;
  active(): number;
  pause(on: boolean): void;
  readback(n: number): Promise<Float32Array | null>;
  dispose(): void;
}

const COUNTS = { webgpu: { full: 40000, phone: 6000 },
  webgl2: { full: 24000, phone: 8000 } };

function ensurePoster(el: HTMLElement, rtl: boolean): void {
  if (el.querySelector("[data-gpu-poster]")) return;
  const d = document.createElement("div");
  d.dataset["gpuPoster"] = "";
  d.style.cssText = "position:absolute;inset:0";
  d.innerHTML = posterSvg({ rtl });
  el.prepend(d);
}

export function mountField(el: HTMLElement, o: FieldOptions = {},
  env: Env = detectEnv()): Field {
  const entries: LogEntry[] = [];
  const t0 = performance.now();
  const log = (step: string, detail: string) => {
    const e = { at: Math.round(performance.now() - t0), step, detail };
    entries.push(e);
    o.onLog?.(e);
    console.info(`[gpu] ${step}: ${detail}`);
  };
  const s = { rung: "poster" as Rung, runner: null as Runner | null,
    drive: null as Drive | null, canvas: null as HTMLCanvasElement | null,
    gone: false };
  const set = (r: Rung, why: string) => {
    s.rung = r;
    el.dataset["gpuRung"] = r;
    el.dataset["gpuWhy"] = why;
    log("rung", `${r} (${why})`);
  };
  el.dataset["gpuRung"] = "pending";
  ensurePoster(el, getComputedStyle(el).direction === "rtl");
  const rest = (from: Rung[]) => climb(from);
  async function climb(order: Rung[]): Promise<void> {
    for (const r of order) {
      if (s.gone) return;
      if (r === "poster") { set("poster", "floor"); return; }
      const ok = await attempt(r as "webgpu" | "webgl2", order);
      if (ok) return;
    }
  }
  async function attempt(r: "webgpu" | "webgl2", order: Rung[]):
    Promise<boolean> {
    const start = o.starts?.[r] ?? (r === "webgpu" ? startWebgpu : startWebgl2);
    const c = o.counts?.[r] ?? COUNTS[r];
    const phone = env.coarsePointer || env.width < 700;
    const n = phone ? c.phone : c.full;
    const canvas = makeCanvas(el);
    log("try", r);
    try {
      const rect = el.getBoundingClientRect();
      const lost = (why: string) => {
        log("lost", `${r}: ${why}`);
        teardown();
        void rest(order.slice(order.indexOf(r) + 1));
      };
      const runner = await start(canvas, n,
        rect.width / Math.max(rect.height, 1), lost);
      // removed while the GPU was starting: end it, start no loop
      if (s.gone) { runner.dispose(); canvas.remove(); return true; }
      s.runner = runner; s.canvas = canvas;
      s.drive = drive(el, canvas, runner, env, n, log);
      set(r, "feature test passed");
      return true;
    } catch (e) {
      canvas.remove();
      log("fail", `${r}: ${(e as Error).message}`);
      return false;
    }
  }
  function teardown(): void {
    s.drive?.stop(); s.runner?.dispose(); s.canvas?.remove();
    s.drive = null; s.runner = null; s.canvas = null;
  }
  const p = plan({ reducedMotion: env.reducedMotion, saveData: env.saveData,
    hasGpuApi: typeof navigator !== "undefined" && "gpu" in navigator,
    disable: o.disable ?? disableFromSearch(location.search) });
  p.skipped.forEach(([r, why]) => log("skip", `${r}: ${why}`));
  const done = climb(p.order);
  return {
    rung: () => s.rung, log: () => entries.slice(),
    ready: () => done, frames: () => s.drive?.frames() ?? 0,
    active: () => s.drive?.active() ?? 0,
    pause: (on) => {
      el.dataset["gpuPaused"] = String(on);
      s.drive?.pause(on);
    },
    readback: async (n) => (s.runner ? s.runner.readback(n) : null),
    dispose: () => { s.gone = true; teardown(); },
  };
}

function makeCanvas(el: HTMLElement): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.dataset["gpuCanvas"] = "";
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:absolute;inset:0;inline-size:100%;" +
    "block-size:100%;display:block;opacity:0;transition:opacity .6s";
  el.append(c);
  nextFrame(() => { c.style.opacity = "1"; });
  return c;
}
