import sharp from "sharp";
import { makeIO } from "./optimise";
import { rng } from "./procedural/rng";

/** A tileable-looking grey grain, as a PNG, made without any download. */
export async function grainPng(size: number, seed: number,
  base = 185, spread = 30): Promise<Buffer> {
  const r = rng(seed);
  const raw = Buffer.alloc(size * size * 3);
  for (let i = 0; i < size * size; i++) {
    const v = Math.max(0, Math.min(255,
      Math.round(base + (r() - 0.5) * spread * 2)));
    raw[i * 3] = v;
    raw[i * 3 + 1] = v - 2;
    raw[i * 3 + 2] = v - 6;
  }
  return sharp(raw, { raw: { width: size, height: size, channels: 3 } })
    .png().toBuffer();
}

/** Set a base-colour texture on the named material of a .glb. */
export async function attachBaseColour(glb: Uint8Array, material: string,
  png: Buffer): Promise<Uint8Array> {
  const io = await makeIO();
  const doc = await io.readBinary(glb);
  const mat = doc.getRoot().listMaterials()
    .find((m) => m.getName() === material);
  if (!mat) throw new Error(`no material named ${material}`);
  const tex = doc.createTexture(`${material}-grain`)
    .setImage(new Uint8Array(png)).setMimeType("image/png");
  mat.setBaseColorTexture(tex);
  return io.writeBinary(doc);
}
