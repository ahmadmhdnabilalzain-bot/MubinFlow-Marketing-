// Live proof for cm-vb-3d-type: 'Dubai' in English and in Arabic as
// extruded, bevelled type, a strip light sweeping across it, 2 s each,
// drawn by the Three.js engine. Fonts come from packages/vector-kit's
// own fetcher (open Noto fonts, licence recorded there).
// Run: node --import tsx lab/cap-map/video-b/cm-vb-3d-type/proof.ts
import { copyFileSync, mkdirSync, readFileSync, writeFileSync }
  from "node:fs";
import path from "node:path";
import { ensureFont, fontPath }
  from "../../../../packages/vector-kit/src/fonts";
import { brightBox, compileShot, encode, meanAbsDiff, readFrame,
  threeRenderer, validateShot, type Frame, type ShotInput }
  from "../../../../packages/studio/three-d/src";

const here = path.dirname(new URL(import.meta.url).pathname);
const work = path.join(here, "work");
mkdirSync(work, { recursive: true });

function shot(text: string, font: string, name: string): ShotInput {
  return { version: 1, name, seed: 7,
    canvas: { width: 720, height: 406, fps: 24, seconds: 2 },
    objects: [{ id: "type", position: [0, 0, 0],
      model: { kind: "text", text, font, licence: "OFL-1.1",
        source: "Noto fonts project (notofonts.github.io)", size: 12,
        depth: 3.2, bevel: 0.3, bevelSegments: 4 } as never,
      material: { baseColor: "#caa24b", metallic: 0.9, roughness: 0.3,
        clearcoat: 0.4 }, physics: { mode: "none" } }],
    set: { kind: "void", floor: "#0b0c10", horizon: "#232a38" },
    lights: [
      { kind: "area", position: [-60, 26, 40], target: [0, 5, 0],
        intensity: 9, size: 14, sizeY: 60, castShadow: true,
        sweep: { to: [60, 26, 40], from: 0, until: 2, easing: "ease" } },
      { kind: "area", position: [0, 40, 60], target: [0, 4, 0],
        intensity: 1.2, size: 50, castShadow: false }],
    environment: { kind: "color", color: "#10131a", intensity: 0.5 },
    camera: { position: [0, 7, 62], lookAt: [0, 5.5, 0], fov: 30 },
    render: { samples: 24, denoise: false, shutter: 0, motionBlurSamples: 2,
      transparent: false, exposure: 0 } };
}

async function render(s: ShotInput, label: string): Promise<void> {
  const c = compileShot(validateShot(s), { assetDir: path.dirname(
    fontPath("noto-sans-bold")) });
  const t = c.types!.type!;
  console.log(label, "bounds", JSON.stringify(t.bounds), "glyphs",
    t.glyphIds.length, t.direction, "triangles", t.triangles);
  const dir = path.join(work, label);
  const r = await threeRenderer.render(s, { outDir: dir, samples: 24,
    textureDir: path.dirname(fontPath("noto-sans-bold")) });
  await encode({ dir, out: path.join(here, `${label}.mp4`), fps: 24 });
  const n = r.files.length, pick = [1, Math.ceil(n / 2), n];
  for (const k of pick) {
    const f = String(k).padStart(4, "0");
    copyFileSync(path.join(dir, `frame_${f}.png`),
      path.join(here, `${label}-${f}.png`));
  }
  const first = readFrame(r.files[0]!), last = readFrame(r.files[n - 1]!);
  const b = brightBox(first, 0.12);
  const crop = (f: Frame): Frame => {
    const data = new Uint8Array(b.w * b.h * 4);
    for (let y = 0; y < b.h; y++) {
      const at = ((b.y0 + y) * f.width + b.x0) * 4;
      data.set(f.data.subarray(at, at + b.w * 4), y * b.w * 4);
    }
    return { width: b.w, height: b.h, data };
  };
  console.log(label, n, "frames", r.secondsTotal.toFixed(1), "s; mean luma"
    + " change inside the type's box, first to last frame:",
    meanAbsDiff(crop(first), crop(last)).toFixed(3), "(same frame:",
    meanAbsDiff(crop(first), crop(first)).toFixed(3) + ")");
}

async function main(): Promise<void> {
  await ensureFont("noto-sans-bold");
  await ensureFont("noto-naskh-arabic-bold");
  const lic = path.join(path.dirname(fontPath("noto-sans-bold")),
    "..", "licences.json");
  writeFileSync(path.join(here, "licences.json"), readFileSync(lic));
  await render(shot("Dubai", "noto-sans-bold.ttf", "dubai-en"), "dubai-en");
  await render(shot("\u062f\u0628\u064a", "noto-naskh-arabic-bold.ttf",
    "dubai-ar"), "dubai-ar");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
