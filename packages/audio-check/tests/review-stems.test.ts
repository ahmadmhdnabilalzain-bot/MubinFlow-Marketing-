// A frozen-stem check with nothing frozen has not run, and a stem
// deleted from disk is named like any other missing one.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { changedStems, freezeStems } from "../src";

describe("frozen stems, odd inputs", () => {
  it("refuses a lock that holds no stem", async () => {
    await expect(changedStems({}, {})).rejects.toThrow(/no stem/);
  });
  it("names a stem whose file is gone from disk", async () => {
    const bed = join(mkdtempSync(join(tmpdir(), "stems-")), "bed.wav");
    writeFileSync(bed, "x");
    const lock = await freezeStems({ bed });
    rmSync(bed);
    expect(await changedStems(lock, { bed })).toEqual(["bed"]);
  });
});
