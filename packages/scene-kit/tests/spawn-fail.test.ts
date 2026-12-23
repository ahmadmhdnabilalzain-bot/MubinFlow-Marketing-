// A program that cannot be started must reject the call that asked for
// it, never bring the process down.
import { chmodSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { inspectModels } from "../src/render/runner";
import { renderFlyover } from "../src/terrain/render";
import { applyTextures } from "../src/textures/blender";

const saved = process.env["MUBINFLOW_BPY_PYTHON"];
const dir = mkdtempSync(path.join(tmpdir(), "spawn-"));
beforeEach(() => {
  const py = path.join(dir, "python");
  writeFileSync(py, "not a program");
  chmodSync(py, 0o600);
  process.env["MUBINFLOW_BPY_PYTHON"] = py;
});
afterEach(() => {
  if (saved === undefined) delete process.env["MUBINFLOW_BPY_PYTHON"];
  else process.env["MUBINFLOW_BPY_PYTHON"] = saved;
});

describe("a Blender that cannot be started", () => {
  it("rejects a model inspection", async () => {
    await expect(inspectModels(["a.obj"], dir)).rejects.toThrow(/EACCES/);
  });
  it("rejects a texture projection", async () => {
    await expect(applyTextures({ model: "primitive:cube", maps: {},
      out: path.join(dir, "o.png") })).rejects.toThrow(/EACCES/);
  });
  it("rejects a flyover", async () => {
    await expect(renderFlyover({ flight: { frames: 1 } } as never,
      { outDir: dir })).rejects.toThrow(/EACCES/);
  });
});
