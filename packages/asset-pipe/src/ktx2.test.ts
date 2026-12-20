import { describe, expect, it } from "vitest";
import { Document } from "@gltf-transform/core";
import { grainPng, attachBaseColour } from "./textures";
import { exportGlb } from "./export";
import { makeBlock } from "./procedural/block";
import { makeIO, optimise } from "./optimise";
import {
  hasToktx, mapKind, modeFor, planFor, readKtx2Info, toktxArgs,
} from "./ktx2";

// A document with one material that uses three kinds of map.
function threeMaps(): { doc: Document; col: never; nor: never; orm: never } {
  const doc = new Document();
  const tex = (n: string) => doc.createTexture(n)
    .setImage(new Uint8Array([1])).setMimeType("image/png");
  const col = tex("col"), nor = tex("nor"), orm = tex("orm");
  doc.createMaterial("m").setBaseColorTexture(col).setNormalTexture(nor)
    .setMetallicRoughnessTexture(orm);
  return { doc, col, nor, orm } as never;
}

describe("map kind picks the codec", () => {
  it("colour is ETC1S in sRGB, normal is UASTC linear", () => {
    const { doc, col, nor, orm } = threeMaps();
    expect(mapKind(doc, col)).toBe("colour");
    expect(mapKind(doc, nor)).toBe("normal");
    expect(mapKind(doc, orm)).toBe("data");
    expect(planFor(doc, col, 0)).toMatchObject(
      { mode: "etc1s", srgb: true });
    expect(planFor(doc, nor, 1)).toMatchObject(
      { mode: "uastc", srgb: false });
    expect(planFor(doc, orm, 2)).toMatchObject(
      { mode: "etc1s", srgb: false });
    expect(modeFor("normal")).toBe("uastc");
  });

  it("the encoder is told the same thing", () => {
    const { doc, col, nor } = threeMaps();
    const a = toktxArgs(planFor(doc, col, 0), "o.ktx2", "i.png");
    const b = toktxArgs(planFor(doc, nor, 1), "o.ktx2", "i.png");
    expect(a).toContain("etc1s");
    expect(a.join(" ")).toContain("--assign_oetf srgb");
    expect(b).toContain("uastc");
    expect(b.join(" ")).toContain("--assign_oetf linear");
    expect(a).toContain("--genmipmap");
  });
});

describe("a missing encoder is reported, not silent", () => {
  it("falls back to webp and says so in the run report", async () => {
    const old = process.env["MUBINFLOW_TOKTX"];
    process.env["MUBINFLOW_TOKTX"] = "/nonexistent/toktx";
    try {
      const glb = await attachBaseColour(await exportGlb(makeBlock()),
        "concrete", await grainPng(64, 3));
      const out = await optimise(glb, { textures: "ktx2" });
      expect(out.ktx2?.encoder.available).toBe(false);
      expect(out.ktx2?.fellBackTo).toBe("webp");
      expect(out.steps.join("\n")).toContain("toktx is not installed");
      const mimes = out.doc.getRoot().listTextures()
        .map((t) => t.getMimeType());
      expect(mimes).toEqual(["image/webp"]);
      expect(hasToktx()).toBe(false);
    } finally {
      if (old === undefined) delete process.env["MUBINFLOW_TOKTX"];
      else process.env["MUBINFLOW_TOKTX"] = old;
    }
  });
});

describe.skipIf(!hasToktx())("real encodes (toktx installed)", () => {
  it("writes KTX2 with ETC1S colour and records the sizes", async () => {
    const glb = await attachBaseColour(await exportGlb(makeBlock()),
      "concrete", await grainPng(512, 11));
    const out = await optimise(glb, { textures: "ktx2" });
    const t = out.doc.getRoot().listTextures()[0]!;
    expect(t.getMimeType()).toBe("image/ktx2");
    const info = readKtx2Info(t.getImage()!);
    expect(info).toMatchObject({ mode: "etc1s", srgb: true,
      width: 512, height: 512 });
    expect(info.levels).toBeGreaterThan(1);
    const line = out.ktx2!.textures[0]!;
    expect(line.fromBytes).toBeGreaterThan(line.toBytes);
    expect(line.toBytes).toBe(t.getImage()!.byteLength);
    expect(out.steps.join("\n")).toMatch(/ktx2 .*etc1s.*KB -> .*KB/);
    const re = await (await makeIO()).readBinary(out.glb);
    expect(re.getRoot().listExtensionsUsed().map((e) => e.extensionName))
      .toContain("KHR_texture_basisu");
  });

  it("a normal map becomes UASTC, linear", async () => {
    const io = await makeIO();
    const doc = await io.readBinary(await exportGlb(makeBlock()));
    const mat = doc.getRoot().listMaterials()[0]!;
    const png = await grainPng(256, 5);
    mat.setNormalTexture(doc.createTexture("nrm")
      .setImage(new Uint8Array(png)).setMimeType("image/png"));
    const out = await optimise(await io.writeBinary(doc),
      { textures: "ktx2" });
    const t = out.doc.getRoot().listTextures()
      .find((x) => x.getName() === "nrm")!;
    expect(readKtx2Info(t.getImage()!)).toMatchObject(
      { mode: "uastc", srgb: false });
  });

  it("the phone tier caps the size at 1024", async () => {
    const glb = await attachBaseColour(await exportGlb(makeBlock()),
      "concrete", await grainPng(2048, 2));
    const out = await optimise(glb, { textures: "ktx2", tier: "phone" });
    expect(out.ktx2!.textures[0]!.width).toBe(1024);
  });
});
