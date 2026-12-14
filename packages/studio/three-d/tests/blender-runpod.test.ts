// The RunPod Blender renderer against a stand-in. No live call, no GPU.
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coffeeShot, frameJob, runpodBlenderRenderer,
  type RunpodShotDeps } from "../src";

const SMALL = { width: 270, height: 480, seconds: 1 };
const PNG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1]);
const reply = (o: object, ok = true, status = 200) => ({ ok, status,
  text: async () => JSON.stringify(o) }) as unknown as Response;

function stand(over: Partial<RunpodShotDeps> = {}) {
  const seen: { url: string; body?: any; auth: string }[] = [];
  const f = (async (url: string, init: any) => {
    seen.push({ url, auth: init.headers.authorization,
      ...(init.body ? { body: JSON.parse(init.body) } : {}) });
    if (url.endsWith("/run")) return reply({ id: "j1" });
    const n = seen.filter((s) => s.url.endsWith("/run")).length;
    const last = seen.filter((s) => s.url.endsWith("/run")).pop()!;
    const frame = Number(last.body.input.args[3].split(":")[0]);
    return reply({ status: "COMPLETED", output: { ok: true, files: [
      { name: `frame_${String(frame).padStart(4, "0")}.png`,
        kind: "image", data_b64: PNG.toString("base64") },
      { name: "timing.json", kind: "text",
        text: JSON.stringify({ frames: [[frame, 2.5]], simSeconds: 0 }) },
      { name: "trajectory.json", kind: "text", text: "[]" }] }, n });
  }) as unknown as typeof fetch;
  const d: RunpodShotDeps = { endpointId: "ep_x", key: "k-test-0002",
    fetch: f, sleep: async () => {}, guard: () => undefined, ...over };
  return { seen, d };
}

describe("the Blender shot on RunPod", () => {
  it("sends one frame a job and writes the frame to the folder",
    async () => {
      const { seen, d } = stand();
      const out = mkdtempSync(path.join(tmpdir(), "rp-"));
      const r = await runpodBlenderRenderer(d).render(
        coffeeShot(SMALL, 1), { outDir: out, from: 3, to: 4 });
      const runs = seen.filter((s) => s.url.endsWith("/run"));
      expect(runs).toHaveLength(2);
      expect(runs[0]!.url).toBe("https://api.runpod.ai/v2/ep_x/run");
      expect(runs[0]!.auth).toBe("Bearer k-test-0002");
      const input = runs[0]!.body.input;
      expect(input.script).toBe("three-d/render_shot.py");
      expect(input.args.slice(0, 4)).toEqual(
        ["{work}/job.json", "{work}/out", "--frames", "3:3"]);
      expect(JSON.parse(input.files["job.json"]).textureDir).toBe(".");
      expect(r.files.map((f) => path.basename(f))).toEqual(
        ["frame_0003.png", "frame_0004.png"]);
      expect(readFileSync(r.files[0]!)).toEqual(PNG);
      expect(r.secondsPerFrame).toEqual([2.5, 2.5]);
    });
  it("asks the host's money check first and sends nothing if refused",
    async () => {
      const { seen, d } = stand({ guard: (n) => `no: ${n} frames` });
      await expect(runpodBlenderRenderer(d).render(coffeeShot(SMALL, 1),
        { outDir: mkdtempSync(path.join(tmpdir(), "rp-")), from: 1,
          to: 2 })).rejects.toThrow("no: 2 frames");
      expect(seen).toHaveLength(0);
    });
  it("says why a job failed, without the key", async () => {
    const f = (async (url: string) => url.endsWith("/run")
      ? reply({ id: "j9" }) : reply({ status: "FAILED",
        output: { error: "blender exited 1" } })) as any;
    const { d } = stand({ fetch: f });
    await expect(runpodBlenderRenderer(d).render(coffeeShot(SMALL, 1),
      { outDir: mkdtempSync(path.join(tmpdir(), "rp-")), from: 1, to: 1 }))
      .rejects.toThrow(/j9 ended FAILED: blender exited 1/);
  });
  it("is unavailable until the endpoint and key are set", async () => {
    const { d } = stand({ endpointId: "" });
    expect((await runpodBlenderRenderer(d).available()).ok).toBe(false);
  });
  it("carries the tracks of a pour to the worker", () => {
    const j = frameJob({ a: 1 }, 5, 8, [[1, 2]]);
    expect(j.args).toContain("--tracks");
    expect(j.args).toContain("8");
    expect(Object.keys(j.files)).toEqual(["job.json", "tracks-in.json"]);
  });
});
