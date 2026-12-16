// Proof run: real texture from the Gemini flash image model through the
// owner's relay, made tileable, mapped, and drawn in Blender.
//   MARKETING_GEMINI_RELAY=https://... node --import tsx \
//     scripts/proof-textures.ts <out dir outside the repo>
// Two or three paid calls at about USD 0.04 each; stops at USD 1.
// Paid, so it runs through the usage gateway: set MF_USAGE_JOB,
// MF_USAGE_STEP, MF_USAGE_ROLE and MF_JOBS_ROOT (tools/lib/usage.mjs).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { gatedFetch } from "../../../tools/lib/usage.mjs";
import {
  applyTextures, generateTexture, makeArcade, makeShip, SET_PALETTE,
  SHIP_PALETTE, tilePreview, writeMaps, writeModel, encodePng,
  type TexturePort,
} from "../src/textures/index";

const relay = process.env.MARKETING_GEMINI_RELAY?.replace(/\/+$/, "");
if (!relay) throw new Error("set MARKETING_GEMINI_RELAY");
const out = process.argv[2];
if (!out) throw new Error("give an output folder");
const MODEL = "gemini-2.5-flash-image";
const CAP_MICROS = 1_000_000, PER_IMAGE_MICROS = 40_000;
let spent = 0;

const port: TexturePort = async (r) => {
  if (spent + PER_IMAGE_MICROS > CAP_MICROS) throw new Error("cap reached");
  const url = `${relay}/generativelanguage.googleapis.com/v1beta/models/`
    + `${MODEL}:generateContent`;
  const res = await gatedFetch(url, { method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: r.prompt }] }],
      generationConfig: { responseModalities: ["IMAGE"] } }) });
  const j = await res.json() as { candidates?: { content: { parts:
    { inlineData?: { data: string } }[] } }[] };
  const part = j.candidates?.[0]?.content.parts.find((p) => p.inlineData);
  if (!part?.inlineData) throw new Error(`no picture: ${res.status}`);
  spent += PER_IMAGE_MICROS;
  return { bytes: Buffer.from(part.inlineData.data, "base64"),
    costMicros: PER_IMAGE_MICROS };
};

async function main() {
  mkdirSync(out!, { recursive: true });
  const sand = await generateTexture(port, { subject:
    "weathered sandstone wall blocks", palette: "warm sand, faint gold dust",
  width: 1024, seed: 1 }, { tries: 2 });
  const maps = writeMaps(out!, "sandstone", sand.maps);
  writeFileSync(path.join(out!, "sandstone-tiled-2x2.png"),
    encodePng(tilePreview(sand.tile, 2)));
  console.log("sandstone seam", sand.seam.toFixed(2), "tries", sand.tries);
  const m = { albedo: maps.albedo!, normal: maps.normal!,
    roughness: maps.roughness! };
  await applyTextures({ model: "primitive:sphere", maps: m, tile: [3, 2],
    size: [512, 512], samples: 24, out: path.join(out!, "sphere-uv.png") });
  const ship = writeModel(out!, "ship", makeShip({ seed: "gold-souk",
    detail: 2 }), SHIP_PALETTE);
  await applyTextures({ model: ship, maps: m, mapping: "box", tile: [0.4,
    0.4], applyTo: ["hull"], size: [768, 432], samples: 32,
  out: path.join(out!, "ship-box.png") });
  const arc = writeModel(out!, "arcade", makeArcade({ seed: 3, arches: 4 }),
    SET_PALETTE);
  await applyTextures({ model: arc, maps: m, mapping: "box", tile: [0.5,
    0.5], applyTo: ["plaster"], size: [768, 432], samples: 32,
  camera: { loc: [7, -17, 2.6], look: [7, 0, 2.4], lens: 35 },
  out: path.join(out!, "arcade-box.png") });
  console.log("spent micros", spent);
}
main();
