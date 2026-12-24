// The connectors' checker is given a film's path (4wj): it measures the
// file where it lies, never writes a copy, and leaves the file alone.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { profileCheck } from "../src/check";

describe("the profile check by path", () => {
  it("measures a film at its path and leaves it there", async () => {
    const dir = mkdtempSync(join(tmpdir(), "chk-"));
    const file = join(dir, "film.mp4");
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
      "testsrc2=size=320x240:rate=30", "-t", "1", "-pix_fmt", "yuv420p",
      file]);
    const before = readdirSync(tmpdir()).filter((n) =>
      n.startsWith("profile-")).length;
    const r = await profileCheck(() => "2026-12-21")({ client: "demo-bakery",
      platform: "tiktok", kind: "video", file: "film.mp4", path: file });
    expect(typeof r.ok).toBe("boolean");
    if (!r.ok) expect(r.differences.length).toBeGreaterThan(0);
    expect(existsSync(file)).toBe(true);
    expect(readdirSync(tmpdir()).filter((n) => n.startsWith("profile-"))
      .length).toBe(before);
  }, 60_000);

  it("refuses a film that names no frame-rate class", async () => {
    const dir = mkdtempSync(join(tmpdir(), "chk-"));
    const file = join(dir, "film.mp4");
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
      "testsrc2=size=320x240:rate=30", "-t", "1", "-pix_fmt", "yuv420p",
      file]);
    const r = await profileCheck(() => "2026-12-23")({ client: "demo-bakery",
      platform: "tiktok", kind: "video", file: "film.mp4", path: file });
    expect(!r.ok && r.differences.join()).toContain("no frame-rate class");
  }, 60_000);
});

describe("a planned still at posting", () => {
  it("passes the rate rule with its hold, and fails without", async () => {
    const dir = mkdtempSync(join(tmpdir(), "chk-"));
    const file = join(dir, "still.mp4");
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i",
      "color=c=gray:size=320x240:rate=30", "-t", "2", "-pix_fmt",
      "yuv420p", file]);
    const check = (holds?: { from: number; to: number }[]) =>
      profileCheck(() => "2026-12-23")({ client: "demo-bakery",
        platform: "tiktok", kind: "video", file: "still.mp4", path: file,
        rateClass: "film", holds });
    const freeze = async (holds?: { from: number; to: number }[]) => {
      const r = await check(holds);
      return !r.ok && /freeze/.test(r.differences.join());
    };
    expect(await freeze()).toBe(true);
    expect(await freeze([{ from: 0, to: 2 }])).toBe(false);
  }, 60_000);
});
