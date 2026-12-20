// Live proof for cm-vb-3d-glb: a model made through packages/asset-pipe
// goes into a 3D shot as `kind glb`, rendered by the Three.js engine.
// Run: node --import tsx lab/cap-map/video-b/cm-vb-3d-glb/proof.ts
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { AnimationClip, QuaternionKeyframeTrack, Quaternion, Vector3 }
  from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { buildSample, makeBottle, optimise }
  from "../../../../packages/asset-pipe/src";
import { installShim } from "../../../../packages/asset-pipe/src/shim";
import { compileShot, encode, threeRenderer, validateShot, type ShotInput }
  from "../../../../packages/studio/three-d/src";

const here = path.dirname(new URL(import.meta.url).pathname);
const work = path.join(here, "work");
mkdirSync(work, { recursive: true });

function shot(model: object, name: string, secs: number,
  camera: object): ShotInput {
  return { version: 1, name, seed: 11,
    canvas: { width: 360, height: 640, fps: 24, seconds: secs },
    objects: [{ id: "bottle", model: model as never, position: [0, 0, 0],
      material: { baseColor: "#ffffff" }, physics: { mode: "none" } }],
    set: { kind: "seamless", color: "#d8d2c6" },
    lighting: { rig: "softbox", target: [0, 11, 0], scale: 1, intensity: 1 },
    environment: { kind: "studio", color: "#202020", intensity: 1 },
    camera: camera as never,
    render: { samples: 24, denoise: false, shutter: 0, motionBlurSamples: 2,
      transparent: false, exposure: 0 } };
}

async function animatedGlb(): Promise<string> {
  installShim();
  const g = makeBottle();
  const q = (deg: number) => new Quaternion().setFromAxisAngle(
    new Vector3(0, 1, 0), (deg * Math.PI) / 180).toArray();
  const clip = new AnimationClip("turn", 2, [new QuaternionKeyframeTrack(
    "bottle.quaternion", [0, 1, 2], [...q(0), ...q(180), ...q(360)])]);
  const out = await new GLTFExporter().parseAsync(g, { binary: true,
    animations: [clip] }) as ArrayBuffer;
  const packed = await optimise(new Uint8Array(out),
    { compression: "none", textures: "none" });
  const file = path.join(work, "bottle-turn.glb");
  writeFileSync(file, packed.glb);
  return file;
}

async function render(s: ShotInput, label: string): Promise<void> {
  const c = compileShot(validateShot(s), { assetDir: work });
  const spec = c.glbs!.bottle!;
  console.log(label, "bounds", JSON.stringify(spec.bounds), "tris",
    spec.triangles, "clips", JSON.stringify(spec.clips));
  const dir = path.join(work, label);
  const r = await threeRenderer.render(s, { outDir: dir, samples: 24,
    textureDir: work });
  console.log(label, r.files.length, "frames", r.secondsTotal.toFixed(1), "s");
  await encode({ dir, out: path.join(here, `${label}.mp4`), fps: 24 });
  for (const n of [1, Math.ceil(r.files.length / 2), r.files.length]) {
    const f = String(n).padStart(4, "0");
    copyFileSync(path.join(dir, `frame_${f}.png`),
      path.join(here, `${label}-${f}.png`));
  }
}

async function main(): Promise<void> {
  const rep = await buildSample({ name: "product-bottle",
    make: () => makeBottle() }, { outDir: work, compression: "none",
    textures: "none" });
  console.log("asset-pipe:", rep.steps.join("; "), "licences",
    JSON.stringify(rep.licences));
  writeFileSync(path.join(here, "licences.json"),
    JSON.stringify(rep.licences, null, 2));
  const base = { kind: "glb", size: 24, licence: "MIT",
    source: "packages/asset-pipe procedural bottle (made in code)" };
  const eye = { position: [0, 16, 62], lookAt: [0, 11, 0], fov: 30 };
  await render(shot({ ...base, file: "product-bottle.glb" }, "orbit", 3,
    { ...eye, orbit: { degrees: 120, easing: "ease" } }), "orbit");
  const turn = path.basename(await animatedGlb());
  await render(shot({ ...base, file: turn, clip: "turn" }, "clip", 2, eye),
    "clip");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
