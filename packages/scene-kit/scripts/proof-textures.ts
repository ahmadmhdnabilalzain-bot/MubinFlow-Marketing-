// Proof run: real texture from the Gemini flash image model through the
// owner's relay, made tileable, mapped, and drawn in Blender.
//   MARKETING_GEMINI_RELAY=https://... node --import tsx \
//     scripts/proof-textures.ts <out dir outside the repo>
// Two or three paid calls at about USD 0.04 each. No money cap stops a
// run (LEDGER 4ys): every call is logged and the total is printed.
// Paid, so it runs through the usage gateway: set MF_USAGE_JOB,
// MF_USAGE_STEP, MF_USAGE_ROLE, MF_USAGE_SERVICE and MF_JOBS_ROOT
// (tools/lib/usage.mjs).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gatedFetch, withUsage } from "../../../tools/lib/usage.mjs";
import {
  applyTextures, generateTexture, makeArcade, makeShip, SET_PALETTE,
  SHIP_PALETTE, tilePreview, writeMaps, writeModel, encodePng,
  type TexturePort,
} from "../src/textures/index";

// no money limit before launch, in the owner's words (LEDGER 4ys)
const NO_CAP = { cap: "none", until: "order-finished", by: "owner",
  said: "dont put limits on cost" };
const MODEL = "gemini-2.5-flash-image";
const PER_IMAGE_MICROS = 40_000;
let spent = 0;

export const proofPort = (relay: string): TexturePort => async (r) => {
  const url = `${relay}/generativelanguage.googleapis.com/v1beta/models/`
    + `${MODEL}:generateContent`;
  const caller = { spend: NO_CAP, service: process.env.MF_USAGE_SERVICE };
  const res = await withUsage(caller, () => gatedFetch(url, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: r.prompt }] }],
      generationConfig: { responseModalities: ["IMAGE"] } }) }));
  const j = await res.json() as { candidates?: { content: { parts:
    { inlineData?: { data: string } }[] } }[] };
  const part = j.candidates?.[0]?.content.parts.find((p) => p.inlineData);
  if (!part?.inlineData) throw new Error(`no picture: ${res.status}`);
  spent += PER_IMAGE_MICROS;
  return { bytes: Buffer.from(part.inlineData.data, "base64"),
    costMicros: PER_IMAGE_MICROS };
};

async function main(relay: string, out: string) {
  const port = proofPort(relay);
  mkdirSync(out, { recursive: true });
  const sand = await generateTexture(port, { subject:
    "weathered sandstone wall blocks", palette: "warm sand, faint gold dust",
  width: 1024, seed: 1 }, { tries: 2 });
  const maps = writeMaps(out, "sandstone", sand.maps);
  writeFileSync(path.join(out, "sandstone-tiled-2x2.png"),
    encodePng(tilePreview(sand.tile, 2)));
  console.log("sandstone seam", sand.seam.toFixed(2), "tries", sand.tries);
  const m = { albedo: maps.albedo!, normal: maps.normal!,
    roughness: maps.roughness! };
  await applyTextures({ model: "primitive:sphere", maps: m, tile: [3, 2],
    size: [512, 512], samples: 24, out: path.join(out, "sphere-uv.png") });
  const ship = writeModel(out, "ship", makeShip({ seed: "gold-souk",
    detail: 2 }), SHIP_PALETTE);
  await applyTextures({ model: ship, maps: m, mapping: "box", tile: [0.4,
    0.4], applyTo: ["hull"], size: [768, 432], samples: 32,
  out: path.join(out, "ship-box.png") });
  const arc = writeModel(out, "arcade", makeArcade({ seed: 3, arches: 4 }),
    SET_PALETTE);
  await applyTextures({ model: arc, maps: m, mapping: "box", tile: [0.5,
    0.5], applyTo: ["plaster"], size: [768, 432], samples: 32,
  camera: { loc: [7, -17, 2.6], look: [7, 0, 2.4], lens: 35 },
  out: path.join(out, "arcade-box.png") });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const relay = process.env.MARKETING_GEMINI_RELAY?.replace(/\/+$/, "");
  if (!relay) throw new Error("set MARKETING_GEMINI_RELAY");
  const out = process.argv[2];
  if (!out) throw new Error("give an output folder");
  // the spend is reported however the run ends
  main(relay, out).finally(() => console.log("spent micros", spent));
}
