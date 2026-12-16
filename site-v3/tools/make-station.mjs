// Makes the station model (a lit ring) on the GPU studio: mode model.
// Run: node --import tsx site-v3/tools/make-station.mjs
import { mkdirSync, appendFileSync } from "node:fs";
import { runpodBlenderRenderer } from
  "../../packages/studio/three-d/src/blender-runpod.ts";

const ID = process.env.RUNPOD_STUDIO_ENDPOINT_ID || "sehrgcyc3oa5bx";
const mat = (c, r, m) => ({ baseColor: c, roughness: r, metallic: m });
const fixed = { mode: "none" };
const box = (id, x, y, z, yaw, size, m) => ({ id, count: 1,
  position: [x, y, z], rotation: [0, yaw, 0],
  model: { kind: "box", size }, material: m, physics: fixed });

function ring(prefix, n, radius, y, size, m, gap) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    if (Math.abs(Math.cos(a)) < gap) continue; // the thread's gates
    out.push(box(`${prefix}-${i}`, radius * Math.sin(a), y,
      radius * Math.cos(a), (a * 180) / Math.PI, size, m));
  }
  return out;
}

const objects = [
  { id: "base", count: 1, position: [0, 0.7, 0],
    model: { kind: "can", radius: 10, height: 1.4, bevel: 0.35 },
    material: mat("#2b3544", 0.35, 0.8), physics: fixed },
  { id: "plate", count: 1, position: [0, 1.65, 0],
    model: { kind: "can", radius: 6.2, height: 0.5, bevel: 0.15 },
    material: mat("#10151c", 0.2, 0.9), physics: fixed },
  { id: "core", count: 1, position: [0, 3.4, 0],
    model: { kind: "sphere", radius: 1.5 },
    material: mat("#f5d442", 0.25, 0.1), physics: fixed },
  ...ring("band", 48, 8.4, 2.7, [1.15, 2.4, 0.9],
    mat("#f5d442", 0.3, 0.2), 0.16),
  ...ring("inner", 32, 4.6, 2.1, [1.0, 0.7, 0.5],
    mat("#c9d2dd", 0.3, 0.9), 0.2),
];

const shot = { version: 1, name: "station", seed: 3,
  canvas: { width: 512, height: 512, fps: 24, seconds: 1 }, objects,
  set: { kind: "void", floor: "#08090c", horizon: "#2b3548",
    horizonHeight: 12, backDistance: 220 },
  lighting: { rig: "softbox", target: [0, 2, 0], scale: 1, intensity: 1 },
  lights: [], environment: { kind: "studio", color: "#202020",
    intensity: 1 },
  camera: { position: [30, 24, 30], lookAt: [0, 2, 0], fov: 30 },
  simulation: { gravity: -981, substeps: 4, seed: 1, settleCheck: false },
  render: { samples: 16, shutter: 0, motionBlurSamples: 1, denoise: false,
    transparent: false, exposure: 0 } };

const r = runpodBlenderRenderer({ endpointId: ID, key: "dummy",
  guard: () => undefined });
const out = "site-v3/public/models";
mkdirSync(out, { recursive: true });
const t0 = Date.now();
const res = await r.model(shot, out);
const s = (Date.now() - t0) / 1000;
console.log(res.file, JSON.stringify(res.facts), `${s}s`);
const day = new Date().toISOString().slice(5, 10);
appendFileSync("site-v3/SPEND.md", `| station glb | ${day} | `
  + `${s.toFixed(0)} s | ${(s * 0.00031).toFixed(3)} |\n`);
