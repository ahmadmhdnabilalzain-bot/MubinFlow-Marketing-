// The scene route: the page the agent wrote goes to the studio's
// scene route, which captures it. A refusal comes back in its words.
import fs from "node:fs";
import path from "node:path";
import { marketingStudioDrawnSource, marketingStudioRenderScene }
  from "@payroll/marketing-studio";
import { registerKitSynth } from "./sound-events";
import type { RouteInput, RouteMade, RouteRefused } from "./types";

/** Writes the page and its further files into a folder. */
export function writeScene(dir: string, i: RouteInput) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), i.source);
  for (const f of i.files) {
    const p = path.join(dir, f.path);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, f.text);
  }
}

const seconds = (file: string) =>
  Number(/t-([\d.]+)\.png$/.exec(file)?.[1] ?? 0);

/** Renders a scene as stills, a draft or a final. */
export async function routeScene(i: RouteInput):
Promise<RouteMade | RouteRefused> {
  if (i.mode === "model") return { ok: false, message: "a model is "
    + "made from a shot (route shot) only" };
  const drawn = marketingStudioDrawnSource([i.source,
    ...i.files.map((f) => f.text)].join("\n"));
  if (drawn) return { ok: false, message: drawn };
  const folder = path.join(i.work, "scene");
  const out = path.join(i.work, "scene-out");
  registerKitSynth();
  writeScene(folder, i);
  const r = await marketingStudioRenderScene({ folder, out, mode: i.mode,
    ...(i.mode === "stills" ? { times: i.times } : {}),
    ...(i.opts.workers ? { workers: i.opts.workers } : {}),
    limits: { maxSeconds: i.limits.maxSeconds,
      maxFrames: i.limits.maxFrames, jobMs: i.limits.jobMs } });
  const blocked = r.blocked.map((b) => `${b.url}: ${b.reason}`);
  if (!r.ok || r.refusals.length > 0) {
    return { ok: false, message: [...r.refusals.map((x) =>
      `${x.code}: ${x.message}${x.at === undefined ? "" : ` (at ${x.at} s)`}`),
    ...blocked].join("; ") || "the scene was refused" };
  }
  const pngs = r.files.filter((f) => f.endsWith(".png"));
  const film = r.files.find((f) => f.endsWith(".mp4"));
  return { ok: true, blocked, frames: pngs.map((f) => ({
    path: path.join(out, f), atMs: Math.round(seconds(f) * 1000) })),
  ...(film ? { film: path.join(out, film) } : {}),
  ...(r.measures?.jumps ? { jumpsAtMs: r.measures.jumps.map((j) =>
    Math.round(j.seconds * 1000)) } : {}) };
}
