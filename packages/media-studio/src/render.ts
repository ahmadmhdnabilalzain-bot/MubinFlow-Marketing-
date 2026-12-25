// `renderPiece`: read the source through Files, send it down its route,
// measure what came out, store it and answer by reference.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  MARKETING_RENDER_LIMITS, MarketingRenderOutput, MarketingPieceKey,
  MarketingRenderMode, MarketingRenderRoute,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingRenderRequest,
} from "@payroll/marketing/marketing";
import { measureFilm, measureStills } from "./measures";
import { routeComposition } from "./route-composition";
import { routeScene } from "./route-scene";
import { routeShot } from "./route-shot";
import { readSource } from "./source";
import { framesOfFilm, putFile, storeAll } from "./store";
import type {
  RouteInput, RouteMade, RouteRefused, StudioMediaOptions,
} from "./types";

const L = MARKETING_RENDER_LIMITS;
const DEFAULTS = { maxSeconds: L.maxSeconds, maxFrames: 36000,
  jobMs: 30 * 60_000, maxFileBytes: Number.MAX_SAFE_INTEGER };

const ROUTES = { scene: routeScene, composition: routeComposition,
  shot: routeShot } as const;

/** The limits in force: the caller's, never above the contract's. */
export function limitsOf(o: StudioMediaOptions) {
  const g = o.limits ?? {};
  return { ...DEFAULTS, ...g,
    maxSeconds: Math.min(g.maxSeconds ?? L.maxSeconds, L.maxSeconds) };
}

function badRequest(r: MarketingRenderRequest): string | null {
  if (!MarketingPieceKey.safeParse(r.piece).success) return "the piece key";
  if (!MarketingRenderRoute.safeParse(r.route).success) return "the route";
  if (!MarketingRenderMode.safeParse(r.mode).success) return "the mode";
  if (r.mode === "frames" && r.route !== "shot") {
    return "a frame set is made from a shot (route shot) only";
  }
  if (r.mode === "model" && r.route !== "shot") {
    return "a model is made from a shot (route shot) only";
  }
  const t = r.times;
  if (r.mode !== "stills") return t === undefined ? null
    : "times are for stills only";
  const ok = t !== undefined && t.length > 0 && t.length <= L.maxStills
    && t.every((x) => Number.isFinite(x) && x >= 0 && x <= L.maxSeconds);
  return ok ? null : `stills need 1 to ${L.maxStills} times, 0 to `
    + `${L.maxSeconds} s`;
}

/** A frame set: its tar, and the frames to look at. */
async function afterFrames(o: StudioMediaOptions, client: string,
  made: RouteMade, work: string) {
  const limits = limitsOf(o);
  const s = await storeAll(o.files, client, { frames: made.frames }, work,
    limits.maxFileBytes);
  if (!s.ok) return s;
  const tar = await putFile(o.files, client, made.tar!,
    { purpose: "media", extension: "tar" }, limits.maxFileBytes);
  if (!tar.ok) return tar;
  const out = MarketingRenderOutput.safeParse({ ...s.stored,
    file: tar.ref, measures: { ...measureStills(made.frames.length, []),
      sizeBytes: fs.statSync(made.tar!).size } });
  return out.success ? marketingOk({ rendered: out.data })
    : marketingRefuse("render-refused", "the frame set could not be "
      + "described in the contract's shape");
}

/** A model: one GLB, kept as kind model, its facts and size measured. */
async function afterModel(o: StudioMediaOptions, client: string,
  m: NonNullable<RouteMade["model"]>) {
  const limits = limitsOf(o);
  const r = await putFile(o.files, client, m.file,
    { purpose: "media", extension: "glb" }, limits.maxFileBytes);
  if (!r.ok) return r;
  const measures = { ...measureStills(0, []), model: m.facts,
    sizeBytes: fs.statSync(m.file).size };
  const out = MarketingRenderOutput.safeParse(
    { frames: [], file: r.ref, measures });
  return out.success ? marketingOk({ rendered: out.data })
    : marketingRefuse("render-refused", "the model could not be described"
      + " in the contract's shape");
}

async function afterRoute(o: StudioMediaOptions, client: string,
  made: RouteMade, work: string) {
  if (made.model) return afterModel(o, client, made.model);
  if (made.tar) return afterFrames(o, client, made, work);
  const limits = limitsOf(o);
  let frames = made.frames;
  let measures;
  if (made.film) {
    measures = await measureFilm(made.film, made.blocked, made.jumpsAtMs);
    const secs = (measures.lengthMs ?? 0) / 1000;
    frames = await framesOfFilm(made.film, secs,
      measures.frameRate ?? 30, 6, path.join(work, "f"));
  } else measures = measureStills(frames.length, made.blocked);
  const s = await storeAll(o.files, client, { frames,
    ...(made.film ? { film: made.film } : {}) }, work, limits.maxFileBytes);
  if (!s.ok) return s;
  const out = MarketingRenderOutput.safeParse({ ...s.stored, measures });
  return out.success ? marketingOk({ rendered: out.data })
    : marketingRefuse("render-refused", "the render could not be described"
      + " in the contract's shape");
}

/** Renders one piece on the studio. */
export async function renderPiece(o: StudioMediaOptions, client: string,
  r: MarketingRenderRequest) {
  const bad = badRequest(r);
  if (bad) return marketingRefuse("invalid-input", `not accepted: ${bad}`);
  const src = await readSource(o.files, client, r.source, r.route);
  if (!src.ok) return src;
  const work = fs.mkdtempSync(path.join(o.workRoot ?? os.tmpdir(),
    "media-studio-"));
  try {
    const input: RouteInput = { work, client, source: src.source.source,
      files: src.source.files, mode: r.mode, times: r.times ?? [], opts: o,
      limits: limitsOf(o) };
    const made: RouteMade | RouteRefused = await ROUTES[r.route](input);
    if (!made.ok) return marketingRefuse("render-refused", made.message);
    return await afterRoute(o, client, made, work);
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}
