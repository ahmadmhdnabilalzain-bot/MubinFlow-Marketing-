// KTX2 (Basis Universal) texture compression through KTX-Software's
// `toktx` (Apache-2.0). Colour maps use ETC1S (small, sRGB); normal
// maps use UASTC (keeps the direction accurate); data maps (occlusion,
// roughness and metal) use ETC1S, linear. A missing encoder is never
// silent: the caller gets a report that says so and falls back to webp.
import { execFile, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import type { Document, Texture } from "@gltf-transform/core";
import { KHRTextureBasisu } from "@gltf-transform/extensions";
import sharp from "sharp";
import type { Tier } from "./types";

const run = promisify(execFile);

export type MapKind = "colour" | "normal" | "data";
export type Ktx2Mode = "etc1s" | "uastc";

export interface Ktx2Plan {
  name: string;
  kind: MapKind;
  mode: Ktx2Mode;
  srgb: boolean;
}

export interface Ktx2TextureLine extends Ktx2Plan {
  width: number;
  height: number;
  fromBytes: number;
  toBytes: number;
}

export interface Ktx2Report {
  /** What was asked for. */
  asked: boolean;
  encoder: { available: boolean; version: string | null; tool: string };
  textures: Ktx2TextureLine[];
  /** Set when ktx2 was asked for and not done. */
  fellBackTo?: "webp";
}

export function toktxPath(): string {
  return process.env["MUBINFLOW_TOKTX"] || "toktx";
}

export function toktxVersion(): string | null {
  // toktx prints its version on the error stream.
  const r = spawnSync(toktxPath(), ["--version"], { encoding: "utf8" });
  if (r.error || r.status !== 0) return null;
  return (r.stdout + r.stderr).trim() || null;
}

export function hasToktx(): boolean {
  return toktxVersion() !== null;
}

/** Which map a texture is, from the material slot that uses it. */
export function mapKind(doc: Document, tex: Texture): MapKind {
  let kind: MapKind = "colour";
  for (const m of doc.getRoot().listMaterials()) {
    if (m.getNormalTexture() === tex) return "normal";
    if (m.getOcclusionTexture() === tex ||
      m.getMetallicRoughnessTexture() === tex) kind = "data";
    if (m.getBaseColorTexture() === tex ||
      m.getEmissiveTexture() === tex) return "colour";
  }
  return kind;
}

export function modeFor(kind: MapKind): Ktx2Mode {
  return kind === "normal" ? "uastc" : "etc1s";
}

export function planFor(doc: Document, tex: Texture, i: number): Ktx2Plan {
  const kind = mapKind(doc, tex);
  return {
    name: tex.getName() || `texture-${i}`, kind, mode: modeFor(kind),
    srgb: kind === "colour",
  };
}

export function toktxArgs(p: Ktx2Plan, out: string, src: string): string[] {
  const codec = p.mode === "etc1s"
    ? ["--encode", "etc1s", "--clevel", "2", "--qlevel", "128"]
    : ["--encode", "uastc", "--uastc_quality", "2", "--zcmp", "18"];
  return ["--t2", ...codec, "--genmipmap",
    "--assign_oetf", p.srgb ? "srgb" : "linear",
    "--assign_primaries", "bt709", out, src];
}

async function encodeOne(tex: Texture, p: Ktx2Plan,
  max: number): Promise<{ bytes: Uint8Array; w: number; h: number }> {
  const dir = mkdtempSync(path.join(tmpdir(), "mf-ktx2-"));
  try {
    const src = path.join(dir, "in.png"), out = path.join(dir, "out.ktx2");
    const png = await sharp(Buffer.from(tex.getImage()!))
      .resize(max, max, { fit: "inside", withoutEnlargement: true })
      .png().toBuffer({ resolveWithObject: true });
    writeFileSync(src, png.data);
    await run(toktxPath(), toktxArgs(p, out, src));
    return { bytes: new Uint8Array(readFileSync(out)),
      w: png.info.width, h: png.info.height };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function describe(l: Ktx2TextureLine): string {
  const kb = (n: number) => `${(n / 1024).toFixed(1)} KB`;
  return `ktx2 ${l.name}: ${l.kind}, ${l.mode}, ${l.width}x${l.height}, ` +
    `${kb(l.fromBytes)} -> ${kb(l.toBytes)}`;
}

/** Turn every texture of a document into KTX2. Needs toktx. */
export async function compressKtx2(doc: Document, tier: Tier,
  steps: string[]): Promise<Ktx2Report> {
  const version = toktxVersion();
  const report: Ktx2Report = { asked: true, textures: [],
    encoder: { available: version !== null, version, tool: toktxPath() } };
  if (version === null) {
    report.fellBackTo = "webp";
    steps.push("ktx2 asked for but toktx is not installed: used webp");
    return report;
  }
  const max = tier === "phone" ? 1024 : 2048;
  const texes = doc.getRoot().listTextures();
  for (let i = 0; i < texes.length; i++) {
    const t = texes[i]!, plan = planFor(doc, t, i);
    const from = t.getImage()!.byteLength;
    const r = await encodeOne(t, plan, max);
    t.setImage(r.bytes).setMimeType("image/ktx2");
    const line = { ...plan, width: r.w, height: r.h,
      fromBytes: from, toBytes: r.bytes.byteLength };
    report.textures.push(line);
    steps.push(describe(line));
  }
  doc.createExtension(KHRTextureBasisu).setRequired(true);
  steps.push(`textures: ktx2, at most ${max}px`);
  return report;
}

export interface Ktx2Info {
  width: number;
  height: number;
  levels: number;
  mode: Ktx2Mode | "other";
  srgb: boolean;
  /** 0 none, 1 BasisLZ, 2 Zstandard, 3 zlib */
  supercompression: number;
}

const MAGIC = [0xab, 0x4b, 0x54, 0x58, 0x20, 0x32, 0x30, 0xbb, 0x0d, 0x0a,
  0x1a, 0x0a];

/** Read the facts of a .ktx2 file from its header and data format block. */
export function readKtx2Info(b: Uint8Array): Ktx2Info {
  if (!MAGIC.every((v, i) => b[i] === v)) throw new Error("not a ktx2 file");
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const dfd = v.getUint32(48, true);
  const model = b[dfd + 12]!, transfer = b[dfd + 14]!;
  return {
    width: v.getUint32(20, true), height: v.getUint32(24, true),
    levels: v.getUint32(40, true), supercompression: v.getUint32(44, true),
    mode: model === 163 ? "etc1s" : model === 166 ? "uastc" : "other",
    srgb: transfer === 2,
  };
}
