// Liquid backgrounds: metaballs, ferrofluid and masked liquid-metal
// paint. The form is chosen from the environment, never by the caller:
//   live      WebGL2 draws every frame while the host is on screen.
//   still     reduced motion: one poster frame, drawn on the CPU.
//   fallback  no WebGL2 or a data saver: the same poster frame.
// The poster is always painted first, so a page never shows a hole.
import type { Env } from "../../capabilities";
import { tierFor } from "../../shaders/fallback";
import { ferroFragment } from "./ferro";
import { buildProgram, GL_OPTIONS, releaseContext } from "./gl";
import { startLive, type Live, type LiquidKind } from "./live";
import { metaballFragment } from "./metaballs";
import { assertUsable, metalFragment, type Mask } from "./metal-paint";
import { BRASS, isBlank, posterFerro, posterMetaballs, posterMetal,
  type Frame, type Palette } from "./poster";

export * from "./sim";
export * from "./metaballs";
export * from "./ferro";
export * from "./metal-paint";
export * from "./poster";
export { type LiquidKind } from "./live";

export type LiquidMode = "live" | "still" | "fallback";
export interface LiquidPlan { mode: LiquidMode; reason: string;
  tier: "full" | "phone"; blobs: number; pixelRatio: number }
export interface LiquidOptions { kind: LiquidKind; palette?: Palette;
  seed?: number; mask?: Mask }
export interface LiquidHandle { plan: LiquidPlan; canvas: HTMLCanvasElement;
  poster: Frame; frames: () => number; stop: () => void }

/** Pure choice of how a section shows the liquid. */
export function planBgLiquid(env: Env, webgl2: boolean): LiquidPlan {
  const tier = tierFor(env);
  const base = { tier, blobs: tier === "phone" ? 4 : 6,
    pixelRatio: tier === "phone" ? 1 : 1.5 };
  const no = (reason: string): LiquidPlan =>
    ({ ...base, mode: "fallback", reason });
  if (!env.webgl) return no("no WebGL");
  if (env.saveData) return no("data saver");
  if (!webgl2) return no("no WebGL2");
  return env.reducedMotion ? { ...base, mode: "still",
    reason: "reduced motion" } : { ...base, mode: "live", reason: "ready" };
}

const FRAGMENT = { metaballs: metaballFragment, ferro: ferroFragment,
  metal: metalFragment } as const;

function posterOf(o: LiquidOptions, plan: LiquidPlan): Frame {
  const pal = o.palette ?? BRASS;
  const w = plan.tier === "phone" ? 270 : 480, h = plan.tier === "phone" ?
    480 : 270;
  if (o.kind === "metal") return posterMetal(assertUsable(o.mask!), pal);
  return o.kind === "ferro" ? posterFerro(w, h, pal) :
    posterMetaballs(w, h, pal, o.seed ?? 7, plan.blobs);
}

function paint(host: HTMLElement, f: Frame): HTMLCanvasElement {
  const c = host.ownerDocument.createElement("canvas");
  c.width = f.width; c.height = f.height;
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  c.getContext("2d")!.putImageData(new ImageData(f.data as
    Uint8ClampedArray<ArrayBuffer>, f.width, f.height), 0, 0);
  host.appendChild(c);
  return c;
}

export function mountBgLiquid(host: HTMLElement, env: Env,
  o: LiquidOptions): LiquidHandle {
  if (o.kind === "metal" && !o.mask) {
    throw new Error("metal paint needs a mask");
  }
  // One canvas, one context: the probe is the live context when live.
  const canvas = host.ownerDocument.createElement("canvas");
  const gl = env.webgl && !env.saveData ?
    canvas.getContext("webgl2", GL_OPTIONS) : null;
  const plan = planBgLiquid(env, !!gl), poster = posterOf(o, plan);
  const still = (p: LiquidPlan): LiquidHandle => {
    releaseContext(gl);
    return { plan: p, poster, canvas: paint(host, poster),
      frames: () => 0, stop: () => {} };
  };
  if (plan.mode !== "live") return still(plan);
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
  const pg = buildProgram(canvas, FRAGMENT[o.kind]);
  if (!pg) return still({ ...plan, mode: "fallback", reason: "GL failed" });
  host.appendChild(canvas);
  let live: Live | undefined;
  const handle: LiquidHandle = { plan, canvas, poster,
    frames: () => live?.frames() ?? 0, stop: () => {
      live?.stop(); pg.dispose(); canvas.remove();
    } };
  // Context lost (GPU reset, tab discarded): the poster takes over.
  const onLost = () => {
    live?.stop(); pg.dispose(); canvas.remove();
    handle.plan = { ...plan, mode: "fallback", reason: "context lost" };
    handle.canvas = paint(host, poster);
    handle.stop = () => handle.canvas.remove();
  };
  live = startLive({ host, canvas, pg, kind: o.kind, env,
    pal: o.palette ?? BRASS, seed: o.seed ?? 7, blobs: plan.blobs,
    ...(o.mask ? { mask: o.mask } : {}), ratio: plan.pixelRatio, onLost });
  return handle;
}

export { isBlank };
