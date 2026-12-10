// A real cut-out on the CPU of a stand-in photograph we make
// (scripts/matte/make_standin.py: a bottle with a metal cap and loose
// fibres; no client material). It needs the model file, so it runs
// only when MARKETING_MATTE_MODEL names it; about 30 seconds.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { matteLocal } from "../src/matte-local";

const model = process.env.MARKETING_MATTE_MODEL;
const d = describe.skipIf(!model);

d("a real cut-out on the CPU", () => {
  it("cuts the cap and fibres out of a stand-in photograph", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "matte-"));
    const make = path.resolve(__dirname, "../scripts/matte/make_standin.py");
    execFileSync("python3", ["-I", make], { cwd: dir });
    const r: any = await matteLocal({ mode: "still",
      src: path.join(dir, "stand.jpg"), outDir: path.join(dir, "out") });
    expect(r).toMatchObject({ ok: true, where: "cpu", cost: 0 });
    const png = execFileSync("python3", ["-I", "-c", `
import sys, numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]), np.float32) / 255
print(a[300:420, 560:640].mean(), a[:100, :100].mean(),
      ((a[170:290, 480:720] > 0.1) & (a[170:290, 480:720] < 0.9)).mean())
`, r.alpha], { cwd: dir }).toString().trim().split(" ").map(Number);
    expect(png[0]).toBeGreaterThan(0.95); // the cap is kept
    expect(png[1]).toBeLessThan(0.02); // the background is gone
    expect(png[2]).toBeGreaterThan(0.01); // fibres have soft edges
    expect(readFileSync(r.cut).subarray(1, 4).toString()).toBe("PNG");
  }, 180_000);
});
