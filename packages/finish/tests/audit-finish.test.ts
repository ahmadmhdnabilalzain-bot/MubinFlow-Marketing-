import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { finishRunner, gradeClip } from "../src";

const tmp = () => mkdtempSync(join(tmpdir(), "audit-finish-"));
const luma = (file: string) => execFileSync("ffmpeg", ["-v", "error", "-i",
  file, "-frames:v", "1", "-vf", "format=gray", "-f", "rawvideo", "-"],
{ maxBuffer: 1 << 24 })[0]!;

/** A look that turns every colour into its opposite. */
function inverse(file: string) {
  let rows = "LUT_3D_SIZE 2\n";
  for (const b of [0, 1]) for (const g of [0, 1]) for (const r of [0, 1]) {
    rows += `${1 - r} ${1 - g} ${1 - b}\n`;
  }
  writeFileSync(file, rows);
}

describe("grade strength", () => {
  it("is the share of the look mixed in", async () => {
    const dir = tmp();
    const input = join(dir, "in.mp4");
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
      "color=c=0xC0C0C0:s=64x64:d=0.2", "-pix_fmt", "yuv420p", input]);
    const look = join(dir, "inv.cube");
    inverse(look);
    const before = luma(input);
    const moved = async (strength: number) => {
      const out = join(dir, `o${strength}.mp4`);
      const r = await gradeClip({ input, look, out, strength });
      expect(r.ok).toBe(true);
      return Math.abs(luma(out) - before);
    };
    expect(await moved(0.1)).toBeLessThan(await moved(0.9));
    expect(await moved(0.1)).toBeLessThan(30);
  });
});

describe("finish sources", () => {
  it("writes no source outside its own work folder", async () => {
    const work = tmp();
    const written: string[] = [];
    const timeline = { sources: [{ id: "../../escaped", path: "a.mp4" }] };
    const files = {
      read: async () => ({ ok: true,
        bytes: new TextEncoder().encode(JSON.stringify(timeline)) }),
      readToFile: async (_c: string, _r: string, to: string) => {
        written.push(resolve(to));
        return { ok: true, size: 0 };
      },
    } as never;
    const answer = await finishRunner({ files, work })({ client: "demo",
      act: "rough-cut", timeline: "t.json", engine: "draft",
      piece: "p" } as never);
    expect(answer.ok).toBe(false);
    for (const to of written) {
      expect(to.startsWith(resolve(work) + sep + "finish-")).toBe(true);
    }
  });
});
