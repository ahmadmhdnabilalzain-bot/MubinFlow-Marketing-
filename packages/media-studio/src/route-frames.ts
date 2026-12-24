// A scroll sequence's frame set from a shot: the shot is rendered at the
// desk size and at the phone's own size, evenly picked, and packed as
// the tar `workspace_import` takes. The scene is filed with the
// client's media, so the set names what it was rendered from.
import fs from "node:fs";
import path from "node:path";
import { checkEdges, FRAME_SHAPE, frameTar }
  from "@payroll/marketing-site-workspace";
import type { ShotInput, ShotRenderer }
  from "@payroll/marketing-studio-three-d";
import type { RouteInput, RouteMade, RouteRefused } from "./types";

/** `n` of the files, evenly, the first and the last among them. */
const pick = (files: string[], n: number) => Array.from({ length: n },
  (_, i) => files[Math.round(i * (files.length - 1) / (n - 1))]!);

export async function routeFrames(i: RouteInput, r: ShotRenderer,
  shot: ShotInput, assets?: string): Promise<RouteMade | RouteRefused> {
  const shape = i.opts.frameShape ?? FRAME_SHAPE;
  const c = (shot as unknown as { canvas: { fps: number;
    seconds: number } }).canvas;
  const total = Math.round(c.seconds * c.fps);
  if (total < shape.desk.min) {
    return { ok: false, message: `the shot runs ${total} frames; a frame `
      + `set needs at least ${shape.desk.min} frames` };
  }
  const rendered = async (name: "desk" | "phone") => {
    const dir = path.join(i.work, name);
    fs.mkdirSync(dir, { recursive: true });
    const canvas = { ...c, width: shape[name].width,
      height: shape[name].height };
    const res = await r.render({ ...shot, canvas } as ShotInput,
      { outDir: dir, ...(assets ? { textureDir: assets } : {}) });
    return pick(res.files, Math.min(res.files.length, shape[name].max));
  };
  const desk = await rendered("desk");
  const phone = await rendered("phone");
  try {
    await checkEdges([...desk, ...phone]);
  } catch (e) {
    return { ok: false, message: `${(e as Error).message}: pull the camera `
      + "back, and let no floor or backdrop edge show" };
  }
  const source = await i.opts.files.putFile(i.client, { purpose: "media",
    extension: "json", path: written(i.work, "scene.json", i.source) });
  if (!source.ok) return { ok: false, message: source.message };
  const tar = path.join(i.work, "set.frames.tar");
  fs.writeFileSync(tar, await frameTar({ desk, phone, source: source.ref,
    shape }));
  // the maker judges the first, a middle and the last desk frame
  const look = pick(desk, 3).map((p, k) => ({ path: p,
    atMs: Math.round(k * c.seconds * 500) }));
  return { ok: true, blocked: [], frames: look, tar };
}

function written(dir: string, name: string, text: string): string {
  const file = path.join(dir, name);
  fs.writeFileSync(file, text);
  return file;
}
