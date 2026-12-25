import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { layOverlays } from "../src/overlays";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lay-rate-"));
const make = (name: string, rate: number, more: string[]) => {
  const f = path.join(dir, name);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    `color=c=blue:s=64x64:r=${rate}:d=1`, ...more, f]);
  return f;
};

describe("overlay frame rate", () => {
  it("refuses an overlay that would have frames repeated", async () => {
    const film = make("film.mp4", 30, ["-pix_fmt", "yuv420p"]);
    const title = make("title.mov", 24, ["-c:v", "prores_ks"]);
    await expect(layOverlays(film, [{ file: title, at: 0 }],
      path.join(dir, "out.mp4"))).rejects.toThrow(/frame rate/);
  });
});
