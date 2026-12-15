// The RunPod model path against a stand-in: no live call, no GPU.
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coffeeShot, modelJob, ModelRefused, runpodBlenderRenderer,
  type ModelFacts, type RunpodShotDeps } from "../src";

const SMALL = { width: 270, height: 480, seconds: 1 };
const GLB = Buffer.from("glTF-fake-bytes");
const facts = (o: Partial<ModelFacts> = {}): ModelFacts => ({
  triangles: 1000, materials: 1, bytes: GLB.length, draco: false,
  bounds: { min: [0, 0, 0], max: [1, 1, 1] }, ...o });
const reply = (o: object) => ({ ok: true, status: 200,
  text: async () => JSON.stringify(o) }) as unknown as Response;

function stand(f: ModelFacts, over: Partial<RunpodShotDeps> = {}) {
  const seen: { url: string; body?: any }[] = [];
  const fetchFn = (async (url: string, init: any) => {
    seen.push({ url, ...(init.body ? { body: JSON.parse(init.body) } : {}) });
    if (url.endsWith("/run")) return reply({ id: "m1" });
    return reply({ status: "COMPLETED", output: { ok: true, files: [
      { name: "model.glb", kind: "file", data_b64: GLB.toString("base64") },
      { name: "model.json", kind: "text", text: JSON.stringify(f) }] } });
  }) as unknown as typeof fetch;
  const d: RunpodShotDeps = { endpointId: "ep_x", key: "k-test-0004",
    fetch: fetchFn, sleep: async () => {}, guard: () => undefined, ...over };
  return { seen, d };
}
const dir = () => mkdtempSync(path.join(tmpdir(), "rpm-"));

describe("the model job", () => {
  it("is one blender job with the export script", () => {
    const j = modelJob({ a: 1 });
    expect(j.kind).toBe("blender");
    expect(j.script).toBe("three-d/export_glb.py");
    expect(j.args).toEqual(["{work}/job.json", "{work}/out"]);
    expect(j.collect).toBe("out");
    expect(JSON.parse(j.files["job.json"])).toEqual(
      { a: 1, textureDir: "." });
  });
});

describe("the Blender model on RunPod", () => {
  it("sends one job and writes the GLB and its facts", async () => {
    const { seen, d } = stand(facts());
    const out = dir();
    const r = await runpodBlenderRenderer(d).model!(coffeeShot(SMALL, 1),
      out);
    expect(seen.filter((s) => s.url.endsWith("/run"))).toHaveLength(1);
    expect(seen[0]!.body.input.script).toBe("three-d/export_glb.py");
    expect(readFileSync(r.file)).toEqual(GLB);
    expect(JSON.parse(readFileSync(r.factsFile, "utf8")).triangles)
      .toBe(1000);
    expect(r.facts.bytes).toBe(GLB.length);
  });
  it("refuses an over-limit model in words and keeps no file",
    async () => {
      const { d } = stand(facts({ triangles: 500_001 }));
      const out = dir();
      const run = runpodBlenderRenderer(d).model!(coffeeShot(SMALL, 1),
        out);
      await expect(run).rejects.toThrow(ModelRefused);
      await expect(run).rejects.toThrow(/500001 triangles/);
      expect(existsSync(path.join(out, "model.glb"))).toBe(false);
      expect(existsSync(path.join(out, "model.json"))).toBe(false);
    });
  it("prices one job as one frame and sends nothing if refused",
    async () => {
      const asked: number[] = [];
      const { seen, d } = stand(facts(), { guard: (n) => {
        asked.push(n); return "no: over the cap"; } });
      await expect(runpodBlenderRenderer(d).model!(coffeeShot(SMALL, 1),
        dir())).rejects.toThrow("no: over the cap");
      expect(asked).toEqual([1]);
      expect(seen).toHaveLength(0);
    });
  it("says so when the worker returns no model", async () => {
    const f = (async (url: string) => url.endsWith("/run")
      ? reply({ id: "m2" }) : reply({ status: "COMPLETED",
        output: { ok: true, files: [] } })) as any;
    const { d } = stand(facts(), { fetch: f });
    await expect(runpodBlenderRenderer(d).model!(coffeeShot(SMALL, 1),
      dir())).rejects.toThrow("no model file");
  });
});
