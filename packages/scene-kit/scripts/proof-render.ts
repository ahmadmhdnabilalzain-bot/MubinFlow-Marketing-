// Renders the proof set at delivery size (1080 x 1080): a packshot set
// of a bottle with depth, mask and normal passes, a bracket made from a
// sketch, and a 24 frame turntable joined into an mp4 with ffmpeg.
// Usage: node --import tsx scripts/proof-render.ts <outdir>
import { execFileSync } from "node:child_process";
import { packshotSet, renderScene, turntable } from "../src/index";
import type { ObjectSpec } from "../src/index";

const out = process.argv[2] ?? "proof";
const side = 1080;

const bottle: ObjectSpec = { id: "bottle", grounded: true,
  material: { color: "#2f6f5e", metallic: 0.1, roughness: 0.25 },
  product: { kind: "bottle", heightMm: 220, bodyDiameterMm: 70,
    neckDiameterMm: 26, neckHeightMm: 30, shoulderHeightMm: 30,
    capHeightMm: 18 } };

// An L bracket, 60 x 50 mm, 10 mm thick: only dimensions and
// horizontal / vertical constraints, from a rough first drawing.
const bracket: ObjectSpec = { id: "bracket", grounded: true,
  material: { color: "#b8bcc4", metallic: 1, roughness: 0.3 },
  product: { kind: "sketch", depthMm: 12, bevelMm: 1, sketch: {
    points: [[0, 0], [58, 1], [61, 11], [9, 9], [11, 48], [0, 52]],
    outline: [0, 1, 2, 3, 4, 5],
    constraints: [
      { type: "fix", p: 0, at: [0, 0] },
      { type: "horizontal", a: 0, b: 1 },
      { type: "distance", a: 0, b: 1, value: 60 },
      { type: "vertical", a: 1, b: 2 },
      { type: "distance", a: 1, b: 2, value: 10 },
      { type: "horizontal", a: 2, b: 3 },
      { type: "distance", a: 2, b: 3, value: 50 },
      { type: "vertical", a: 3, b: 4 },
      { type: "distance", a: 3, b: 4, value: 40 },
      { type: "horizontal", a: 4, b: 5 },
      { type: "distance", a: 4, b: 5, value: 10 },
      { type: "vertical", a: 5, b: 0 },
    ] } } };

const all = ["beauty", "depth", "mask", "normal"] as const;
const p1 = await renderScene(packshotSet({ object: bottle, width: side,
  height: side, samples: 64, passes: [...all] },
["front", "three_quarter", "back", "top"]), `${out}/bottle`);
console.log("bottle packshot", p1.manifest.seconds, "s");
const p2 = await renderScene(packshotSet({ object: bracket, width: side,
  height: side, samples: 64, passes: ["beauty", "mask"],
  background: { transparent: true },
  floor: { color: "#ffffff", shadowCatcher: true } },
["three_quarter", "top"]), `${out}/bracket`);
console.log("bracket packshot", p2.manifest.seconds, "s");
const t = await renderScene(turntable({ object: bottle, width: side,
  height: side, samples: 32 }, 24), `${out}/turntable`);
console.log("turntable", t.manifest.seconds, "s");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "24",
  "-i", `${out}/turntable/turn-%d.png`, "-c:v", "libx264", "-pix_fmt",
  "yuv420p", `${out}/turntable.mp4`]);
