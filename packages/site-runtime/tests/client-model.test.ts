// A client's own model: only glb or gltf, inside the size and triangle
// budget, refused in plain words when it fails, and the client's own.
import { describe, expect, it } from "vitest";
import {
  Group, Mesh, MeshStandardMaterial, PlaneGeometry, SphereGeometry,
} from "three";
import { exportGlb, makeIO } from "../../asset-pipe/src/index";
import {
  checkModel, MAX_SENT_TRIANGLES, MAX_UPLOAD_BYTES, modelKind,
} from "../src/scenes/client-model";

const own = { client: "kestrel-bakery", job: "job-1" };

async function bottle(): Promise<Uint8Array> {
  const g = new Group();
  g.add(new Mesh(new SphereGeometry(1, 48, 32),
    new MeshStandardMaterial({ color: 0x884422 })));
  return exportGlb(g);
}

/** A plane of n by n squares: 2 n n triangles, nothing to merge. */
async function grid(n: number): Promise<Uint8Array> {
  const geo = new PlaneGeometry(10, 10, n, n);
  const p = geo.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    p.setZ(i, Math.sin(p.getX(i) * 3) * Math.cos(p.getY(i) * 5));
  }
  const g = new Group();
  g.add(new Mesh(geo, new MeshStandardMaterial()));
  return exportGlb(g);
}

async function asGltf(glb: Uint8Array, external = false) {
  const io = await makeIO();
  const { json, resources } = await io.writeJSON(await io.readBinary(glb));
  if (!external) {
    const uri = json.buffers![0]!.uri!;
    const data = Buffer.from(resources[uri]!).toString("base64");
    json.buffers![0]!.uri = `data:application/octet-stream;base64,${data}`;
  }
  return new TextEncoder().encode(JSON.stringify(json));
}

describe("a client's own model", () => {
  it("takes a glb, tidies it and builds a turntable scene", async () => {
    const r = await checkModel({ name: "bottle.glb", bytes: await bottle(),
      ...own });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.scene.block).toBe("turntable");
    expect(r.measure.triangles).toBeGreaterThan(1000);
    expect(r.measure.fileBytes).toBe(r.glb.length);
    expect(r.steps.length).toBeGreaterThan(0);
    expect(new TextDecoder().decode(r.glb.subarray(0, 4))).toBe("glTF");
  });
  it("takes a gltf that holds its data inside the file", async () => {
    const r = await checkModel({ name: "bottle.GLTF",
      bytes: await asGltf(await bottle()), ...own });
    expect(r.ok).toBe(true);
  });
  it("knows only glb and gltf by name", () => {
    expect(modelKind("a.glb")).toBe("glb");
    expect(modelKind("a.gltf")).toBe("gltf");
    for (const n of ["a.obj", "a.fbx", "a.zip", "a.glb.exe", "glb", ""]) {
      expect(modelKind(n)).toBe("");
    }
  });
  it("refuses any other kind of file in plain words", async () => {
    const r = await checkModel({ name: "chair.obj",
      bytes: new TextEncoder().encode("v 0 0 0"), ...own });
    expect(r).toEqual({ ok: false, why: expect.stringContaining(
      "Only a .glb or .gltf") });
  });
  it("refuses a file named glb that is not one", async () => {
    const r = await checkModel({ name: "x.glb",
      bytes: new TextEncoder().encode("hello hello hello"), ...own });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.why).toContain("not a real .glb");
  });
  it("refuses a gltf that needs a second file", async () => {
    const r = await checkModel({ name: "x.gltf",
      bytes: await asGltf(await bottle(), true), ...own });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.why).toContain("single .glb");
  });
  it("refuses an empty file and one over the upload size", async () => {
    const e = await checkModel({ name: "x.glb", bytes: new Uint8Array(0),
      ...own });
    expect(e).toEqual({ ok: false, why: "The file is empty." });
    const big = await checkModel({ name: "x.glb",
      bytes: new Uint8Array(MAX_UPLOAD_BYTES + 1), ...own });
    expect(big.ok).toBe(false);
    if (!big.ok) expect(big.why).toMatch(/the most we take is 200\.0 MB/);
  });
  it("refuses a model with too many triangles as sent", async () => {
    const n = Math.ceil(Math.sqrt(MAX_SENT_TRIANGLES / 2)) + 10;
    const r = await checkModel({ name: "huge.glb", bytes: await grid(n),
      ...own });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.why).toContain("Simplify the model");
  });
  it("refuses a model still too heavy after tidying", async () => {
    const r = await checkModel({ name: "heavy.glb", bytes: await grid(300),
      ...own });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.why).toContain("too heavy for a web page");
      expect(r.why).toContain("triangles: 180,000");
    }
  });
  it("records the model as the client's own, with no licence of ours",
    async () => {
      const r = await checkModel({ name: "bottle.glb",
        bytes: await bottle(), client: "dune-florist", job: "job-7" });
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.record).toEqual({ own: true, client: "dune-florist",
        job: "job-7", fileName: "bottle.glb", licence: "client-owned" });
    });
});
