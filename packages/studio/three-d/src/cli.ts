#!/usr/bin/env tsx
// render-shot <shot.json|coffee|pack|panel|depth|heap>
//   --engine blender|three --out dir
//   [--from n --to n --step n --samples n --width w --height h
//    --seconds s --beans n --tracks file.json --textures dir
//    --video out.mp4]
import { readFileSync, writeFileSync } from "node:fs";
import { blenderRenderer } from "./blender";
import { encode } from "./encode";
import { DEFAULT_TEXTURES } from "./renderer";
import { coffeeShot, packShot } from "./shots";
import { heapShot, panelDepthShot, panelTurnShot } from "./shots2";
import type { ShotInput } from "./schema";
import { threeRenderer } from "./threejs";
import { ShotRefused } from "./validate";

const a = process.argv.slice(2);
const opt = (k: string) => a.includes(k) ? a[a.indexOf(k) + 1] : undefined;
const num = (k: string) => opt(k) === undefined ? undefined : Number(opt(k));

async function main() {
  const which = a[0];
  if (!which || which.startsWith("--")) {
    console.error("usage: render-shot <shot.json|coffee|pack|panel|depth|heap> "
      + "--engine blender|three --out <dir>");
    process.exit(2);
  }
  const size = { width: num("--width") ?? 1080, height: num("--height")
    ?? 1920, seconds: num("--seconds") ?? 4 };
  const shot: ShotInput = which === "coffee"
    ? coffeeShot(size, num("--beans") ?? 150)
    : which === "pack" ? packShot(size)
      : which === "panel" ? panelTurnShot(size)
        : which === "depth" ? panelDepthShot(size)
          : which === "heap" ? heapShot(size, num("--beans") ?? 700)
            : JSON.parse(readFileSync(which, "utf8"));
  const engine = opt("--engine") ?? "blender";
  const r = engine === "three" ? threeRenderer : blenderRenderer;
  const av = await r.available();
  if (!av.ok) { console.error(av.reason); process.exit(3); }
  const tracks = opt("--tracks")
    ? JSON.parse(readFileSync(opt("--tracks")!, "utf8")) : undefined;
  const res = await r.render(shot, { outDir: opt("--out") ?? "out",
    ...(num("--from") ? { from: num("--from")! } : {}),
    ...(num("--to") ? { to: num("--to")! } : {}),
    ...(num("--step") ? { step: num("--step")! } : {}),
    ...(num("--samples") ? { samples: num("--samples")! } : {}),
    ...(tracks ? { tracks } : {}),
    textureDir: opt("--textures") ?? DEFAULT_TEXTURES });
  writeFileSync(`${opt("--out") ?? "out"}/report.json`, JSON.stringify({
    engine: res.engine, frames: res.files.length,
    seconds: res.secondsTotal, simSeconds: res.simSeconds,
    perFrame: res.secondsPerFrame }, null, 1));
  const v = opt("--video");
  if (v) {
    const fps = (shot as { canvas: { fps: number } }).canvas.fps;
    await encode({ dir: opt("--out") ?? "out", out: v, fps,
      start: num("--from") ?? 1 });
  }
  console.log(`${res.engine}: ${res.files.length} frames in `
    + `${res.secondsTotal.toFixed(1)} s`);
}

main().catch((e) => {
  console.error(e instanceof ShotRefused ? e.message : e);
  process.exit(1);
});
