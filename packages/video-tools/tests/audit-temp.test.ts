import { chmodSync, mkdtempSync, readdirSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { renderTransitions } from "../src";
import { readThumbs, THUMB_H, THUMB_W } from "../src/motion-checks";
import { clip, tmp } from "./media";

const saved = { ...process.env };
afterEach(() => { process.env.PATH = saved.PATH;
  process.env.TMPDIR = saved.TMPDIR ?? "/tmp"; });

describe("what a tool leaves behind", () => {
  it("removes the filter script after a transition", async () => {
    const dir = tmp();
    const a = clip(join(dir, "a.mp4"), "color=c=red", 1);
    const b = clip(join(dir, "b.mp4"), "color=c=blue", 1);
    const own = mkdtempSync(join(tmpdir(), "audit-tmp-"));
    process.env.TMPDIR = own;
    await renderTransitions({ width: 64, height: 64, joins: [{}],
      clips: [{ path: a, duration: 1 }, { path: b, duration: 1 }] },
    join(dir, "out.mp4"));
    expect(readdirSync(own).filter((n) => n.startsWith("vt-")))
      .toEqual([]);
  });

  it("reads frames from a program that warns a great deal", async () => {
    const dir = mkdtempSync(join(tmpdir(), "audit-bin-"));
    const bin = join(dir, "ffmpeg");
    writeFileSync(bin, "#!/bin/sh\nhead -c 1000000 /dev/zero >&2\n"
      + `head -c ${THUMB_W * THUMB_H} /dev/zero\n`);
    chmodSync(bin, 0o755);
    process.env.PATH = dir + delimiter + saved.PATH;
    expect(await readThumbs("any.mp4")).toHaveLength(1);
  }, 20_000);
});
