// Live proof for cm-vb-3d-path: a camera flies a spline through three
// keys round a procedural can, 3 s, drawn by the Three.js engine.
// Run: node --import tsx lab/cap-map/video-b/cm-vb-3d-path/proof.ts
import { copyFileSync, mkdirSync, readFileSync, writeFileSync }
  from "node:fs";
import path from "node:path";
import { compileShot, encode, hashPixels, meanAbsDiff, packShot,
  readFrame, threeRenderer, validateShot, type ShotInput }
  from "../../../../packages/studio/three-d/src";

const here = path.dirname(new URL(import.meta.url).pathname);
const work = path.join(here, "work");
mkdirSync(work, { recursive: true });
const assets = path.resolve(here, "../../../../packages/studio/three-d/assets");

const shot = packShot({ width: 540, height: 960, seconds: 3 },
  { samples: 24, motionBlurSamples: 4 }) as ShotInput & any;
shot.canvas.fps = 24;
shot.camera = { position: [30, 8, 0], lookAt: [0, 5, 0], fov: 28,
  path: { keys: [
    { at: 0, position: [32, 7, 6], lookAt: [0, 5, 0] },
    { at: 1.5, position: [-4, 13, 30], lookAt: [0, 6, 0] },
    { at: 3, position: [-30, 6, -6], lookAt: [0, 5, 0] }] } };
shot.lights = [{ kind: "area", position: [-34, 22, 26], target: [0, 5, 0],
  intensity: 2, size: 7, sizeY: 52, color: "#fff6e8" }];
shot.render.shutter = 0; shot.render.motionBlurSamples = 2;

const c = compileShot(validateShot(shot));
const keyFrames = [0, 36, 72].map((f) => c.cameraPosition[f + 1]);
console.log("camera at keys", JSON.stringify(keyFrames));
writeFileSync(path.join(here, "path-proof.json"),
  JSON.stringify({ keys: shot.camera.path.keys, atKeyFrames: keyFrames }));
const dir = path.join(work, "run");
const t0 = Date.now();
const r = await threeRenderer.render(shot, { outDir: dir, samples: 24,
  textureDir: assets });
await encode({ dir, out: path.join(here, "can-flight.mp4"), fps: 24 });
const n = r.files.length;
for (const k of [1, 37, n]) {
  const f = String(k).padStart(4, "0");
  copyFileSync(path.join(dir, `frame_${f}.png`),
    path.join(here, `can-flight-${f}.png`));
}
const a = readFrame(r.files[0]!), m = readFrame(r.files[36]!),
  z = readFrame(r.files[n - 1]!);
console.log("frames", n, "seconds", ((Date.now() - t0) / 1000).toFixed(1));
console.log("mean diff first-mid", meanAbsDiff(a, m).toFixed(3),
  "mid-last", meanAbsDiff(m, z).toFixed(3));
console.log("hashes", [0, 36, n - 1].map((i) => hashPixels(r.files[i]!)));
