// The shot route's RunPod Blender seam, with a stand-in renderer. It
// needs no browser: the route is called directly.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coffeeShot } from "@payroll/marketing-studio-three-d";
import { routeShot } from "../src/route-shot";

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
