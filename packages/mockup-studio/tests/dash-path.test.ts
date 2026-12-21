// A relative file name that starts with "-" must not be read by ffprobe
// as an option (follow-ups 5, item 5): marketingClipProbe resolves the
// path first.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { marketingClipProbe } from "../src/video";

const made: string[] = [];
function dashed(name: string): string {
  const dir = mkdtempSync(join(tmpdir(), "dash-test-"));
  const src = join(dir, "v.mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f",
    "lavfi", "-i", "testsrc2=s=320x180:r=30:d=1", "-pix_fmt",
    "yuv420p", src]);
  copyFileSync(src, name);
  made.push(name);
  rmSync(dir, { recursive: true, force: true });
  return name;
}
afterEach(() => {
  for (const f of made.splice(0)) rmSync(f, { force: true });
});

describe("a file name that starts with a dash", () => {
  it("marketingClipProbe reads it", async () => {
    const r = await marketingClipProbe(dashed("-dash-mockup.mp4"));
    expect(r.width).toBe(320);
  });
});
