// Review of cm-ss-loop (cap-social): faults pinned by tests that
// failed before the fix. No render step: the source is a 1 s test clip.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { makeGif, makeLoopMp4, postLoop } from "../src";
import { brand } from "./fixtures";

const dir = mkdtempSync(join(tmpdir(), "review-loop-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const clip = join(dir, "clip.mp4");
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
  "testsrc=s=160x160:d=1:r=10", "-pix_fmt", "yuv420p", clip]);

describe("a file over the cap is not left behind", () => {
  it("the GIF", () => {
    const out = join(dir, "big.gif");
    expect(() => makeGif(clip, out, { maxBytes: 100 })).toThrow(RangeError);
    expect(existsSync(out)).toBe(false);
  });
  it("the loop MP4", () => {
    const out = join(dir, "big.mp4");
    expect(() => makeLoopMp4(clip, out, { maxBytes: 100 }))
      .toThrow(RangeError);
    expect(existsSync(out)).toBe(false);
  });
});

describe("the background picture's name is a safe URL", () => {
  const url = (image: string): string => {
    const html = postLoop(brand, { headline: "Fresh roast daily", image })
      .html;
    return /url\('([^']*)'\)/.exec(html)![1]!;
  };
  it("keeps # and ? out of the URL's own syntax", () => {
    expect(url("/w/tea #1?.png")).toMatch(
      /^assets\/tea%20%231%3F-[0-9a-f]{8}\.png$/);
  });
  it("a quote in the name cannot close the string", () => {
    expect(url("/w/it's.png")).not.toContain("'");
  });
});

describe("a loop short of its own fades is refused", () => {
  it("under 1.5 s the last frame cannot match the first", () => {
    expect(() => postLoop(brand, { headline: "Fresh roast daily",
      duration: 0.6 })).toThrow(RangeError);
    expect(() => postLoop(brand, { headline: "Fresh roast daily",
      duration: 1.5 })).not.toThrow();
  });
});
