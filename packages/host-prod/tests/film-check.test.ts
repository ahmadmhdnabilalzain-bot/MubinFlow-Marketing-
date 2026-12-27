// The film check the service asks before a film becomes a post: the
// delivery profile's own words for a file that is off it.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, expect, test } from "vitest";
import { filmCheckOf } from "../src/service-host";

const dir = mkdtempSync(path.join(os.tmpdir(), "film-check-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** A reel as the studio stores it, with or without an edit list. */
function reel(name: string, listed: boolean) {
  const out = path.join(dir, name);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
    "testsrc2=s=1080x1920:r=30:d=4", "-f", "lavfi", "-i",
    "sine=f=440:r=48000:d=4", "-c:v", "libx264", "-pix_fmt", "yuv420p",
    "-af", "loudnorm=I=-14:TP=-2", "-ar", "48000", "-c:a", "aac",
    "-shortest", ...(listed ? ["-movflags", "+faststart"]
      : ["-use_editlist", "0", "-movflags",
        "+faststart+negative_cts_offsets"]), out]);
  return new Uint8Array(readFileSync(out));
}

const check = (bytes: Uint8Array | null) => filmCheckOf({
  time: { day: () => "2026-12-27" },
  ports: { files: { read: async () => bytes
    ? { ok: true as const, bytes }
    : { ok: false as const, code: "not-found" as const,
      message: "no such file" } } },
})("c1", "c1/media/a.mp4", "instagram", "short-video");

test("a reel as it is stored passes", async () => {
  expect(await check(reel("good.mp4", false))).toBeNull();
});

test("a reel with an edit list is refused in words", async () => {
  expect(await check(reel("listed.mp4", true)))
    .toMatch(/edit list/);
});

test("a file that cannot be read is said so", async () => {
  expect(await check(null)).toBe("it could not be read: no such file");
});
