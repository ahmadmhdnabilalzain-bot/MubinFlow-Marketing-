import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { layOverlays } from "../src/overlays";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lay-"));
const make = (name: string, args: string[]) => {
  const f = path.join(dir, name);
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args, f]);
  return f;
};
const colour = (c: string, size = "64x64") => ["-f", "lavfi", "-i",
  `color=c=${c}:s=${size}:r=24:d=1`];
const pixel = (file: string, at: number) => [...execFileSync("ffmpeg",
  ["-v", "error", "-ss", String(at), "-i", file, "-frames:v", "1", "-vf",
    "crop=1:1:32:32,format=rgb24", "-f", "rawvideo", "-"])];

describe("overlays over a film", () => {
  const film = make("film.mp4", [...colour("blue"), "-pix_fmt", "yuv420p"]);
  const red = make("red.mov", [...colour("red"), "-c:v", "prores_ks",
    "-profile:v", "4444", "-pix_fmt", "yuva444p10le"]);

  it("shows the overlay from its time, not before", async () => {
    const out = path.join(dir, "out.mp4");
    await layOverlays(film, [{ file: red, at: 0.5 }], out);
    expect(pixel(out, 0.1)[2]).toBeGreaterThan(200);
    expect(pixel(out, 0.75)[0]).toBeGreaterThan(200);
  });
  it("refuses an overlay of another shape", async () => {
    const other = make("wide.mov", [...colour("red", "128x64"), "-c:v",
      "prores_ks"]);
    await expect(layOverlays(film, [{ file: other, at: 0 }],
      path.join(dir, "no.mp4"))).rejects.toThrow(/shape/);
  });
});
