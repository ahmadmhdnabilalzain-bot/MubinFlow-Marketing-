// The shot route: a 3D shot (data) goes to the 3D package. Its
// Three.js engine is the default; Blender is used only when the caller
// has said it is installed.
import fs from "node:fs";
import path from "node:path";
import {
  encode, ShotRefused, threeRenderer, validateShot,
  type RenderOptions, type ShotInput, type ShotRenderer,
} from "@payroll/marketing-studio-three-d";
import { blenderWithModel, routeModel } from "./route-model";
import { studioRoot } from "./studio-root";
import type { RouteInput, RouteMade, RouteRefused } from "./types";

type Canvas = { width: number; height: number; fps: number;
  seconds: number };
const canvasOf = (s: ShotInput) => (s as unknown as { canvas: Canvas })
  .canvas;

function engineOf(i: RouteInput): ShotRenderer {
  if (i.opts.shotEngine === "runpod-blender" && i.opts.runpodBlender) {
    return i.opts.runpodBlender;
  }
  return i.opts.blenderInstalled === true && i.opts.shotEngine === "blender"
    ? blenderWithModel(textureDir()) : threeRenderer;
}

/** A draft is half size and lightly sampled. */
function drafted(s: ShotInput): ShotInput {
  const c = canvasOf(s);
  const even = (n: number) => Math.max(2, 2 * Math.round(n / 4));
  return { ...s, canvas: { ...c, width: even(c.width),
    height: even(c.height) } } as ShotInput;
}

function checkShot(i: RouteInput): ShotInput | string {
  let shot: ShotInput;
  try {
    shot = JSON.parse(i.source) as ShotInput;
    validateShot(shot);
  } catch (e) {
    return e instanceof ShotRefused ? e.message
      : "the shot is not valid JSON";
  }
  const c = canvasOf(shot);
  const frames = Math.round(c.seconds * c.fps);
  return c.seconds > i.limits.maxSeconds || frames > i.limits.maxFrames
    ? `the shot runs ${c.seconds} s (${frames} frames); the limit is `
      + `${i.limits.maxSeconds} s and ${i.limits.maxFrames} frames`
    : shot;
}

function textureDir(): string | undefined {
  const tex = path.join(studioRoot(), "three-d", "assets");
  return fs.existsSync(tex) ? tex : undefined;
}

function opts(dir: string, extra: Partial<RenderOptions>): RenderOptions {
  const tex = textureDir();
  return { outDir: dir, ...(tex ? { textureDir: tex } : {}), ...extra };
}

async function stills(r: ShotRenderer, shot: ShotInput, i: RouteInput) {
  const c = canvasOf(shot);
  const frames: RouteMade["frames"] = [];
  let tracks: RenderOptions["tracks"];
  for (const t of i.times) {
    const n = Math.min(Math.round(c.seconds * c.fps),
      Math.round(t * c.fps) + 1);
    const dir = path.join(i.work, `shot-${frames.length}`);
    fs.mkdirSync(dir, { recursive: true });
    const res = await r.render(shot, opts(dir,
      { from: n, to: n, ...(tracks ? { tracks } : {}) }));
    tracks = res.tracks;
    frames.push({ path: res.files[0] as string,
      atMs: Math.round(t * 1000) });
  }
  return frames;
}

/** Renders a shot as stills, a draft or a final. */
export async function routeShot(i: RouteInput):
Promise<RouteMade | RouteRefused> {
  const checked = checkShot(i);
  if (typeof checked === "string") return { ok: false, message: checked };
  const r = engineOf(i);
  const av = await r.available();
  if (!av.ok) return { ok: false, message: `the ${r.name} engine is not `
    + `available: ${av.reason ?? "no reason given"}` };
  try {
    if (i.mode === "model") return await routeModel(r, checked, i.work);
    if (i.mode === "stills") {
      return { ok: true, blocked: [], frames: await stills(r, checked, i) };
    }
    const shot = i.mode === "draft" ? drafted(checked) : checked;
    const dir = path.join(i.work, "shot-film");
    fs.mkdirSync(dir, { recursive: true });
    await r.render(shot, opts(dir, i.mode === "draft" ? { samples: 8 } : {}));
    const film = path.join(i.work, "shot.mp4");
    await encode({ dir, out: film, fps: canvasOf(shot).fps });
    return { ok: true, blocked: [], frames: [], film };
  } catch (e) {
    return { ok: false, message: e instanceof ShotRefused ? e.message
      : String((e as Error).message).slice(0, 500) };
  }
}
