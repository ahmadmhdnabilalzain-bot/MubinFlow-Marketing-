import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { grey } from "../src/ff";
import { NEAR_HASH_BITS } from "../src/findings";
import { ahash, hamming } from "../src/pixels";
import { makeImages } from "./fixture";

const hashes = () => {
  const dir = mkdtempSync(path.join(tmpdir(), "ig-fix-"));
  return Promise.all(makeImages(dir, 38).map(async (f) =>
    ahash((await grey(path.join(dir, f), "null", 8, 8, 1))[0]!)));
};

describe("the fixture pictures", () => {
  it("are the same every run, no two near each other", async () => {
    const first = await hashes();
    expect(await hashes()).toEqual(first);
    const near = first.flatMap((a, i) => first.slice(i + 1)
      .flatMap((b, j) => (hamming(a, b) <= NEAR_HASH_BITS
        ? [`${i}~${i + 1 + j}: ${hamming(a, b)}`] : [])));
    expect(near).toEqual([]);
  }, 120_000);
});
