// A client's own 3D model for a job: only glb or gltf, refused in plain
// words when it fails, kept for the client who sent it and no other.
import { mkdtempSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { exportGlb, makeBottle } from "../../../packages/asset-pipe/src/index";

const state = vi.hoisted(() => ({ seat: null as null | {
  client: string | null; reader: string } }));
vi.mock("../src/server/seat", () => ({
  currentSeat: async () => state.seat }));

const ctx = (job: string) => ({ params: Promise.resolve({ job }) });
let dir = "";

async function glb(): Promise<Uint8Array<ArrayBuffer>> {
  return new Uint8Array(await exportGlb(makeBottle()));
}
function post(file: File | string, job = "job-1") {
  const f = new FormData();
  f.append("model", file);
  return import("../src/app/client/model/[job]/route").then((m) =>
    m.POST(new NextRequest(`http://x/client/model/${job}`,
      { method: "POST", body: f }), ctx(job)));
}
const get = (job = "job-1") =>
  import("../src/app/client/model/[job]/route").then((m) =>
    m.GET(new NextRequest(`http://x/client/model/${job}`), ctx(job)));

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "models-"));
  process.env.MARKETING_MODEL_FOLDER = dir;
  state.seat = { client: "kestrel-bakery", reader: "client" };
});

describe("the model upload route", () => {
  it("keeps a good glb and builds a scene for the client's job",
    async () => {
      const r = await post(new File([await glb()], "bottle.glb"));
      const j = await r.json();
      expect(r.status).toBe(200);
      expect(j.scene).toMatchObject({ block: "turntable",
        glbUrl: "/client/model/job-1" });
      expect(existsSync(join(dir, "kestrel-bakery", "job-1",
        "model.glb"))).toBe(true);
      const back = await get();
      expect(back.status).toBe(200);
      expect(back.headers.get("content-type")).toBe("model/gltf-binary");
    });
  it("refuses any other file kind in plain words and keeps nothing",
    async () => {
      const r = await post(new File(["v 0 0 0"], "chair.obj"));
      expect(r.status).toBe(422);
      expect((await r.json()).why).toContain("Only a .glb or .gltf");
      expect(existsSync(join(dir, "kestrel-bakery"))).toBe(false);
    });
  it("refuses a broken glb and keeps nothing", async () => {
    const r = await post(new File(["not a model at all"], "x.glb"));
    expect(r.status).toBe(422);
    expect((await r.json()).why).toContain("not a real .glb");
    expect(existsSync(join(dir, "kestrel-bakery"))).toBe(false);
  });
  it("asks for a file when none is sent", async () => {
    expect((await post("just text")).status).toBe(400);
  });
  it("is the client's own: another client sees none of it", async () => {
    await post(new File([await glb()], "bottle.glb"));
    state.seat = { client: "dune-florist", reader: "client" };
    expect((await get()).status).toBe(404);
  });
  it("sends no one without a seat, and no operator, to a client's job",
    async () => {
      state.seat = null;
      expect((await post(new File([await glb()], "a.glb"))).status)
        .toBe(401);
      state.seat = { client: null, reader: "operator" };
      expect((await get()).status).toBe(403);
    });
  it("refuses a job number that is not one", async () => {
    expect((await post(new File([await glb()], "a.glb"), "a/../b"))
      .status).toBe(404);
  });
});
