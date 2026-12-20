import { describe, expect, it } from "vitest";
import {
  anyCompressed, chooseSource, formatName, gpuFormats, textureFacts,
} from "../src/web-b/ktx2";

const NONE = { astc: false, etc2: false, bptc: false, s3tc: false,
  pvrtc: false };

describe("which formats the GPU has", () => {
  it("reads the extension names the renderer knows", () => {
    const has = (n: string) => n === "EXT_texture_compression_bptc" ||
      n === "WEBGL_compressed_texture_s3tc";
    expect(gpuFormats(has)).toEqual({ ...NONE, bptc: true, s3tc: true });
    expect(anyCompressed(gpuFormats(has))).toBe(true);
    expect(anyCompressed(gpuFormats(() => false))).toBe(false);
  });
});

describe("the loader falls back without the formats", () => {
  it("uses the KTX2 file when a compressed format exists", () => {
    const c = chooseSource("/a.ktx2.glb", "/a.webp.glb",
      { ...NONE, astc: true });
    expect(c).toMatchObject({ url: "/a.ktx2.glb", via: "ktx2" });
  });

  it("uses the fallback copy when none exists, and says why", () => {
    const c = chooseSource("/a.ktx2.glb", "/a.webp.glb", NONE);
    expect(c).toMatchObject({ url: "/a.webp.glb", via: "fallback" });
    expect(c.reason).toContain("no compressed texture format");
  });

  it("with no fallback file it keeps the KTX2 file and says so", () => {
    const c = chooseSource("/a.ktx2.glb", undefined, NONE);
    expect(c.url).toBe("/a.ktx2.glb");
    expect(c.reason).toContain("no fallback file");
  });
});

describe("reading a loaded model's textures", () => {
  it("lists slot, format name and size", () => {
    const tex = { isCompressedTexture: true, format: 36492,
      image: { width: 512, height: 512 }, mipmaps: [{}, {}, {}] };
    const root = { traverse: (f: (o: unknown) => void) =>
      f({ material: { name: "concrete", map: tex, normalMap: null } }) };
    const facts = textureFacts(root as never);
    expect(facts).toEqual([{ material: "concrete", slot: "map",
      compressed: true, format: 36492, formatName: "BPTC RGBA",
      mipmaps: 3, width: 512, height: 512 }]);
    expect(formatName(1023)).toContain("uncompressed");
    expect(formatName(5)).toBe("format 5");
  });
});
