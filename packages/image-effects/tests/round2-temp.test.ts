// A judging run that fails leaves no temporary folder behind.
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error a plain script
import { judge } from "../live/beat.mjs";

const saved = process.env["TMPDIR"];
const slug = "zz-round2-no-such-look";
afterEach(() => {
  process.env["TMPDIR"] = saved ?? "/tmp";
  rmSync(path.resolve(__dirname, "../../../lab/w-gap-image-fx/pairs", slug),
    { recursive: true, force: true });
});

describe("a pair judge that fails", () => {
  it("leaves nothing in the temporary folder", async () => {
    const own = mkdtempSync(path.join(tmpdir(), "beat-"));
    process.env["TMPDIR"] = own;
    await expect(judge(slug, { source: "no-such-picture", round: 1 }))
      .rejects.toThrow();
    expect(readdirSync(own).filter((n) => n.startsWith("fx-"))).toEqual([]);
  }, 60_000);
});
