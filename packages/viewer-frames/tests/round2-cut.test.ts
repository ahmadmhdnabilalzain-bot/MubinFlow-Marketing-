// A cut that throws partway leaves no copy of the client's picture.
import { chmodSync, mkdtempSync, readdirSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { cutFrames } from "../src/frames";
import { still } from "./kit";

const saved = process.env["TMPDIR"];
afterEach(() => { process.env["TMPDIR"] = saved ?? "/tmp"; });

describe("a cut that throws", () => {
  it("removes its folder", async () => {
    // a stand-in ffmpeg whose "picture" cannot be read back
    const bin = path.join(mkdtempSync(path.join(tmpdir(), "bin-")), "ff");
    writeFileSync(bin, "#!/bin/sh\nfor a; do o=$a; done\nmkdir \"$o\"\n");
    chmodSync(bin, 0o700);
    const picture = still();
    const own = mkdtempSync(path.join(tmpdir(), "cut-"));
    process.env["TMPDIR"] = own;
    await expect(cutFrames(picture, 4, { ffmpeg: bin, ffprobe: bin }))
      .rejects.toThrow(/EISDIR/);
    expect(readdirSync(own).filter((n) => n.startsWith("viewer-")))
      .toEqual([]);
  });
});
