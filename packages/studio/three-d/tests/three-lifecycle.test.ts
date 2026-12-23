// The Three.js renderer must give back what it opened, and report a
// page error as a refusal, whatever Chromium does. Playwright is
// replaced here, so no browser is started.
import { afterEach, describe, expect, it, vi } from "vitest";
import { threeRenderer, type ShotInput } from "../src";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const launch = vi.fn();
vi.mock("playwright-core", () => ({ chromium: { launch: (a: unknown) =>
  launch(a) } }));

const shot: ShotInput = { version: 1, name: "life", seed: 1,
  canvas: { width: 90, height: 160, fps: 24, seconds: 1 },
  objects: [{ id: "b", model: { kind: "box", size: [4, 4, 4] },
    position: [0, 2, 0], material: { baseColor: "#ffffff" },
    physics: { mode: "none" } }] as never,
  lights: [{ kind: "area", position: [30, 60, 90], target: [0, 10, 0],
    intensity: 4, size: 40 }],
  environment: { kind: "color", color: "#000000", intensity: 0 },
  camera: { position: [0, 12, 70], lookAt: [0, 10, 0], fov: 30 },
  render: { samples: 1, denoise: false, shutter: 0, motionBlurSamples: 2,
    transparent: false, exposure: 0 } };

const servers = () => (process as unknown as {
  getActiveResourcesInfo(): string[] }).getActiveResourcesInfo()
  .filter((r) => r === "TCPServerWrap").length;
const out = () => mkdtempSync(path.join(tmpdir(), "life-"));

afterEach(() => launch.mockReset());

describe("the Three.js renderer cleans up", () => {
  it("closes its server when Chromium will not start", async () => {
    launch.mockRejectedValue(new Error("no chromium here"));
    const before = servers();
    await expect(threeRenderer.render(shot, { outDir: out() }))
      .rejects.toThrow(/no chromium/);
    await new Promise((r) => setTimeout(r, 50));
    expect(servers()).toBe(before);
  });

  it("turns a page error into a refusal and closes the browser",
    async () => {
      const close = vi.fn(async () => {});
      launch.mockResolvedValue({ close, newPage: async () => {
        const on: Record<string, (e: Error) => void> = {};
        return { on: (ev: string, cb: (e: Error) => void) => {
          on[ev] = cb;
        },
        goto: async () => { setTimeout(() => on.pageerror?.(
          new Error("the model would not load")), 5); },
        waitForFunction: () => new Promise(() => {}) };
      } });
      const before = servers();
      await expect(threeRenderer.render(shot, { outDir: out() }))
        .rejects.toThrow(/would not load/);
      await new Promise((r) => setTimeout(r, 50));
      expect(close).toHaveBeenCalledOnce();
      expect(servers()).toBe(before);
    }, 8000);
});
