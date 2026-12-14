// The shot route's RunPod Blender seam, with a stand-in renderer. It
// needs no browser: the route is called directly.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coffeeShot } from "@payroll/marketing-studio-three-d";
import { routeShot } from "../src/route-shot";
import { runpodShotEngine, runpodShotGuard } from "../src/runpod-shot";

const fake = (log: string[]) => ({ name: "blender" as const,
  available: async () => ({ ok: true }),
  render: async () => { log.push("render");
    throw new Error("fake runpod renderer reached"); } });
const input = (opts: object): any => ({
  work: mkdtempSync(path.join(tmpdir(), "rp-")), mode: "stills",
  times: [0], files: [], opts, source: JSON.stringify(
    coffeeShot({ width: 270, height: 480, seconds: 1 }, 1)),
  limits: { maxSeconds: 60, maxFrames: 2000, jobMs: 60_000,
    maxFileBytes: 50_000_000 } });

describe("a shot through the RunPod Blender seam", () => {
  it("uses the host's renderer when it is asked for", async () => {
    const log: string[] = [];
    const r: any = await routeShot(input({ shotEngine: "runpod-blender",
      runpodBlender: fake(log) }));
    expect(log).toEqual(["render"]);
    expect(r.ok).toBe(false);
    expect(r.message).toContain("fake runpod");
  });
  it("does not touch it unless the engine is asked for", async () => {
    const log: string[] = [];
    await routeShot(input({ runpodBlender: fake(log) }));
    expect(log).toEqual([]);
  }, 120_000);
});


const cfg = (o: object = {}): any => ({ endpointId: "ep_x",
  openKey: async () => "k-test-0003", secondsPerFrame: 3,
  microsPerSecond: 372, capMicros: 50_000, ...o });

describe("the host's RunPod shot engine", () => {
  it("refuses without a measured rate, and over the cap", () => {
    expect(runpodShotGuard(cfg({ secondsPerFrame: undefined }), 1))
      .toContain("not estimated");
    expect(runpodShotGuard(cfg(), 10)).toBeUndefined();
    expect(runpodShotGuard(cfg(), 100)).toContain("over the cap");
    expect(runpodShotGuard(cfg(), 10, 64)).toBeUndefined();
    expect(runpodShotGuard(cfg(), 10, 512)).toContain("over the cap");
    const m = cfg({ samplesMeasured: 16 });
    expect(runpodShotGuard(m, 10, 16)).toBeUndefined();
    expect(runpodShotGuard(m, 10, 100)).toContain("over the cap");
  });
  it("says so when the key is not stored, and sends nothing", async () => {
    const seen: string[] = [];
    const e = runpodShotEngine(cfg({ openKey: async () => null,
      fetch: async (u: string) => { seen.push(u); return {} as any; } }));
    await expect(e.render(coffeeShot({ width: 270, height: 480,
      seconds: 1 }, 1), { outDir: mkdtempSync(path.join(tmpdir(), "rp-")),
      from: 1, to: 1 })).rejects.toThrow("key is not stored");
    expect(seen).toEqual([]);
  });
});
