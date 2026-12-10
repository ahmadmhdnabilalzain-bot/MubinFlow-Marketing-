import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const dir = path.resolve(__dirname, "../../../engines/blender-image");

describe("the pod's job runner", () => {
  it("passes its own steps (python unittest)", () => {
    const r = spawnSync("python3", ["-B", "-m", "unittest",
      "test_runner", "-v"], { cwd: dir, encoding: "utf8" });
    expect(r.stderr).toContain("OK");
    expect(r.status).toBe(0);
  });
});
