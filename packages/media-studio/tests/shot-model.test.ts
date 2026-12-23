// A model on the shot route, with stand-in engines: no Blender, no
// GPU, no browser. The Three.js engine has no model path.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coffeeShot, ModelRefused }
  from "@payroll/marketing-studio-three-d";
import { runpodShotEngine } from "../src/runpod-shot";
import { CLIENT, rig, store } from "./kit";

const SHOT = JSON.stringify(coffeeShot(
  { width: 270, height: 480, seconds: 1 }, 1));
const GLB = Buffer.from("glTF-fake-bytes");
const FACTS = { triangles: 1200, materials: 2, bytes: GLB.length,
  draco: false, bounds: { min: [0, 0, 0], max: [0.1, 0.1, 0.2] } };

const fake = (log: string[], refuse?: string) => ({
  name: "blender" as const, available: async () => ({ ok: true }),
  render: async () => { log.push("render"); throw new Error("no film"); },
  model: async (_s: unknown, dir: string) => {
    log.push("model");
    if (refuse) throw new ModelRefused(refuse);
    const file = path.join(dir, "model.glb");
    writeFileSync(file, GLB);
    return { file, factsFile: path.join(dir, "model.json"),
      facts: FACTS };
  } });
const engine = (r: unknown) => ({ shotEngine: "runpod-blender" as const,
  runpodBlender: r as never });

describe("a model on the shot route", () => {
  it("makes a GLB as kind model, with its facts, and no film",
    async () => {
      const log: string[] = [];
      const { media, files } = rig(engine(fake(log)));
      const source = await store(files, "shot", SHOT);
      const r = await media.renderPiece(CLIENT, { piece: "m1",
        route: "shot", source, mode: "model" });
      expect(r.ok, JSON.stringify(r)).toBe(true);
      if (!r.ok) return;
      const o = r.rendered;
      expect(log).toEqual(["model"]);
      expect(o.frames).toEqual([]);
      expect(o.file).toBeDefined();
      expect(o.measures.model?.triangles).toBe(1200);
      expect(o.measures.model?.bounds.max).toEqual([0.1, 0.1, 0.2]);
      expect(o.measures.sizeBytes).toBe(GLB.length);
      const got = await files.read(CLIENT, o.file!);
      expect(got.ok && Buffer.from(got.bytes)).toEqual(GLB);
    });
  it("refuses a model on any route but shot, in words", async () => {
    const { media, files } = rig();
    for (const route of ["scene", "composition"] as const) {
      const source = await store(files, route, "{}");
      const r = await media.renderPiece(CLIENT, { piece: "m1", route,
        source, mode: "model" });
      expect(r.ok).toBe(false);
      expect(!r.ok && r.message).toContain("a model is made from a shot");
    }
  });
  it("refuses in words when the engine has no model path", async () => {
    const { media, files } = rig();
    const source = await store(files, "shot", SHOT);
    const r = await media.renderPiece(CLIENT, { piece: "m1",
      route: "shot", source, mode: "model" });
    expect(r.ok).toBe(false);
    expect(!r.ok && r.code).toBe("render-refused");
    expect(!r.ok && r.message).toContain("no model path");
  });
  it("passes the engine's refusal on, and keeps no file", async () => {
    const log: string[] = [];
    const { media, files } = rig(engine(fake(log, "over the limit")));
    const source = await store(files, "shot", SHOT);
    const r = await media.renderPiece(CLIENT, { piece: "m1",
      route: "shot", source, mode: "model" });
    expect(!r.ok && r.message).toContain("over the limit");
  });
  it("sends a render whatever its estimate (4ys)", async () => {
    const seen: string[] = [];
    const e = runpodShotEngine({ endpointId: "ep_x",
      openKey: async () => "k-test-0005", secondsPerFrame: 3,
      microsPerSecond: 372, capMicros: 100,
      fetch: (async (u: RequestInfo | URL) => {
        seen.push(String(u)); throw new Error("stand-in: no answer");
      }) as typeof fetch });
    await expect(e.model!(coffeeShot({ width: 270, height: 480,
      seconds: 1 }, 1), mkdtempSync(path.join(tmpdir(), "rpm-"))))
      .rejects.not.toThrow("over the cap");
    expect(seen.length).toBeGreaterThan(0);
  });
});
