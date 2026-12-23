import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { partsOf } from "../../viewer-av/src/frames";

const saved = process.env.TMPDIR;
afterEach(() => { process.env.TMPDIR = saved ?? "/tmp"; });

describe("a picture shown to a model", () => {
  it("leaves no copy of the client's picture in temporary folders",
    async () => {
      const dir = mkdtempSync(join(tmpdir(), "audit-still-"));
      const png = join(dir, "p.png");
      execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i",
        "color=c=red:s=64x64", "-frames:v", "1", png]);
      expect(readFileSync(png).length).toBeGreaterThan(0);
      const own = mkdtempSync(join(tmpdir(), "audit-tmp-"));
      process.env.TMPDIR = own;
      expect(await partsOf("still", png)).not.toBeNull();
      expect(readdirSync(own).filter((n) => n.startsWith("viewer-")))
        .toEqual([]);
    });
});
