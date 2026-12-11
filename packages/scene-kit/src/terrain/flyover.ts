// Place spec in, flyover video and credits out, all in one folder.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { creditLine } from "./sources";
import { encodeVideo, renderFlyover, type FlyoverOptions } from "./render";
import { buildPlace, type BuildDeps, type PlaceScene } from "./scene";
import type { PlaceInput } from "./place-spec";

export interface FlyoverResult { scene: PlaceScene; video?: string;
  frames: string[]; credits: string }

export async function placeToFlyover(
  input: PlaceInput, deps: Omit<BuildDeps, "textureOut">, outDir: string,
  opts: Partial<FlyoverOptions> & { video?: boolean } = {},
): Promise<FlyoverResult> {
  mkdirSync(outDir, { recursive: true });
  const tex = path.join(outDir, "ground.png");
  const b = await buildPlace(input, { ...deps, textureOut: tex });
  writeFileSync(tex, b.texturePng);
  const credits = creditLine(b.scene.credits);
  writeFileSync(path.join(outDir, "CREDITS.txt"),
    b.scene.credits.map((c) => `${c.text}\n${c.url}\n`).join("\n")
    + b.scene.notes.map((n) => `\nNote: ${n}`).join(""));
  writeFileSync(path.join(outDir, "place.json"), JSON.stringify(b.scene));
  const frames = await renderFlyover(b.scene, { outDir, ...opts });
  const video = opts.video === false ? undefined
    : path.join(outDir, "flyover.mp4");
  if (video) await encodeVideo(outDir, b.scene.render.fps, video);
  return { scene: b.scene, frames, credits, ...(video ? { video } : {}) };
}
