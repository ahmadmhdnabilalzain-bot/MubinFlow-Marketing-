import { NodeIO, type Document } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import {
  dedup, draco, instance, meshopt, prune, quantize, textureCompress, weld,
} from "@gltf-transform/functions";
import draco3d from "draco3dgltf";
import { MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";
import sharp from "sharp";
import { compressKtx2, hasToktx, type Ktx2Report } from "./ktx2";
import type { Compression, TextureCodec, Tier } from "./types";

export { hasToktx };

export interface OptimiseOptions {
  compression?: Compression;
  textures?: TextureCodec;
  tier?: Tier;
  /** Smallest group of repeats that becomes one instanced draw. */
  instanceMin?: number;
}

export interface Optimised {
  glb: Uint8Array;
  doc: Document;
  steps: string[];
  /** Set when textures: "ktx2" was asked for: what the encoder did. */
  ktx2?: Ktx2Report;
}

export async function makeIO(): Promise<NodeIO> {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
  return new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "draco3d.encoder": await draco3d.createEncoderModule(),
    "draco3d.decoder": await draco3d.createDecoderModule(),
    "meshopt.encoder": MeshoptEncoder,
    "meshopt.decoder": MeshoptDecoder,
  });
}

async function compressTextures(doc: Document, codec: TextureCodec,
  tier: Tier, steps: string[]): Promise<Ktx2Report | undefined> {
  if (codec === "none" || doc.getRoot().listTextures().length === 0) return;
  let report: Ktx2Report | undefined;
  if (codec === "ktx2") {
    report = await compressKtx2(doc, tier, steps);
    if (!report.fellBackTo) return report;
  }
  const max = tier === "phone" ? 1024 : 2048;
  await doc.transform(textureCompress({
    encoder: sharp, targetFormat: "webp", resize: [max, max], quality: 82,
  }));
  steps.push(`textures: webp, at most ${max}px`);
  return report;
}

async function compressGeometry(doc: Document, mode: Compression,
  steps: string[]): Promise<void> {
  if (mode === "draco") {
    await doc.transform(draco({ method: "edgebreaker" }));
  } else if (mode === "meshopt") {
    await doc.transform(quantize(), meshopt({ encoder: MeshoptEncoder,
      level: "high" }));
  }
  steps.push(`geometry: ${mode}`);
}

export async function optimise(glb: Uint8Array,
  o: OptimiseOptions = {}): Promise<Optimised> {
  const io = await makeIO();
  const doc = await io.readBinary(glb);
  const steps: string[] = [];
  const tier = o.tier ?? "desktop";
  await doc.transform(dedup(), instance({ min: o.instanceMin ?? 3 }),
    prune(), weld());
  steps.push("dedup, instance repeats, prune, weld");
  const ktx2 = await compressTextures(doc, o.textures ?? "webp", tier,
    steps);
  await compressGeometry(doc, o.compression ?? "meshopt", steps);
  const out: Optimised = { glb: await io.writeBinary(doc), doc, steps };
  if (ktx2) out.ktx2 = ktx2;
  return out;
}
