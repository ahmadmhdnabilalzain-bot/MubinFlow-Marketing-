// A glTF loader that reads KTX2 (Basis) textures, Draco and Meshopt,
// and falls back to a plain-texture copy of the model when the browser
// has no compressed texture format. The transcoder files are fetched
// only when a KTX2 file is really loaded.
import type { Object3D, Texture, WebGLRenderer } from "three";
import type { GLTF, GLTFLoader } from
  "three/examples/jsm/loaders/GLTFLoader.js";

export interface GpuFormats {
  astc: boolean;
  etc2: boolean;
  bptc: boolean;
  s3tc: boolean;
  pvrtc: boolean;
}

const EXT: Record<keyof GpuFormats, string> = {
  astc: "WEBGL_compressed_texture_astc",
  etc2: "WEBGL_compressed_texture_etc",
  bptc: "EXT_texture_compression_bptc",
  s3tc: "WEBGL_compressed_texture_s3tc",
  pvrtc: "WEBGL_compressed_texture_pvrtc",
};

/** Which compressed texture formats the GPU accepts. */
export function gpuFormats(has: (name: string) => boolean): GpuFormats {
  const f = {} as GpuFormats;
  for (const k of Object.keys(EXT) as (keyof GpuFormats)[]) {
    f[k] = Boolean(has(EXT[k]));
  }
  return f;
}

export const anyCompressed = (f: GpuFormats): boolean =>
  f.astc || f.etc2 || f.bptc || f.s3tc || f.pvrtc;

export interface Choice {
  url: string;
  via: "ktx2" | "fallback";
  reason: string;
}

/** Pick the model file: KTX2 when the GPU can use it, else the copy. */
export function chooseSource(url: string, fallbackUrl: string | undefined,
  f: GpuFormats): Choice {
  if (anyCompressed(f)) {
    return { url, via: "ktx2", reason: "the browser has a compressed format" };
  }
  if (fallbackUrl) {
    return { url: fallbackUrl, via: "fallback",
      reason: "the browser has no compressed texture format" };
  }
  return { url, via: "ktx2",
    reason: "no compressed format and no fallback file: uncompressed decode" };
}

export interface LoaderOptions {
  /** Folder with the Basis transcoder files. Turns KTX2 on. */
  basisPath?: string;
  dracoPath?: string;
}

export interface ModelLoader {
  loader: GLTFLoader;
  formats: GpuFormats;
  dispose: () => void;
}

export async function createGltfLoader(renderer: WebGLRenderer,
  o: LoaderOptions = {}): Promise<ModelLoader> {
  const { GLTFLoader } = await import(
    "three/examples/jsm/loaders/GLTFLoader.js");
  const loader = new GLTFLoader();
  const formats = gpuFormats((n) => renderer.extensions.has(n));
  const disposers: (() => void)[] = [];
  if (o.dracoPath) {
    const { DRACOLoader } = await import(
      "three/examples/jsm/loaders/DRACOLoader.js");
    const d = new DRACOLoader().setDecoderPath(o.dracoPath);
    loader.setDRACOLoader(d);
    disposers.push(() => d.dispose());
  }
  const { MeshoptDecoder } = await import(
    "three/examples/jsm/libs/meshopt_decoder.module.js");
  loader.setMeshoptDecoder(MeshoptDecoder);
  if (o.basisPath) {
    const { KTX2Loader } = await import(
      "three/examples/jsm/loaders/KTX2Loader.js");
    const k = new KTX2Loader().setTranscoderPath(o.basisPath)
      .detectSupport(renderer);
    loader.setKTX2Loader(k);
    disposers.push(() => k.dispose());
  }
  return { loader, formats, dispose: () => disposers.forEach((d) => d()) };
}

export interface LoadedModel {
  gltf: GLTF;
  via: Choice["via"];
  url: string;
  reason: string;
  formats: GpuFormats;
  dispose: () => void;
}

export async function loadModel(renderer: WebGLRenderer, url: string,
  o: LoaderOptions & { fallbackUrl?: string } = {}): Promise<LoadedModel> {
  const ml = await createGltfLoader(renderer, o);
  const pick = chooseSource(url, o.fallbackUrl, ml.formats);
  const gltf = await ml.loader.loadAsync(pick.url);
  return { gltf, ...pick, formats: ml.formats, dispose: ml.dispose };
}

const NAMES: Record<number, string> = {
  1023: "RGBA8 (uncompressed)", 33776: "S3TC DXT1 RGB",
  33777: "S3TC DXT1 RGBA", 33778: "S3TC DXT3 RGBA",
  33779: "S3TC DXT5 RGBA", 36196: "ETC1 RGB", 37492: "ETC2 RGB",
  37496: "ETC2 RGBA", 36492: "BPTC RGBA", 37808: "ASTC 4x4 RGBA",
  35840: "PVRTC 4bpp RGB", 35842: "PVRTC 4bpp RGBA",
};

export const formatName = (n: number): string => NAMES[n] ?? `format ${n}`;

export interface TextureFact {
  material: string;
  slot: string;
  compressed: boolean;
  format: number;
  formatName: string;
  mipmaps: number;
  width: number;
  height: number;
}

const SLOTS = ["map", "normalMap", "roughnessMap", "metalnessMap",
  "aoMap", "emissiveMap"] as const;

/** What the renderer holds for each texture on a loaded model. */
export function textureFacts(root: Object3D): TextureFact[] {
  const out: TextureFact[] = [];
  root.traverse((o) => {
    const mat = (o as { material?: unknown }).material as
      Record<string, unknown> | undefined;
    if (!mat) return;
    for (const slot of SLOTS) {
      const t = mat[slot] as Texture | null | undefined;
      if (!t) continue;
      const img = t.image as { width?: number; height?: number } | null;
      out.push({
        material: String(mat["name"] ?? ""), slot,
        compressed: Boolean((t as { isCompressedTexture?: boolean })
          .isCompressedTexture),
        format: t.format, formatName: formatName(t.format),
        mipmaps: t.mipmaps?.length ?? 0,
        width: img?.width ?? 0, height: img?.height ?? 0,
      });
    }
  });
  return out;
}
