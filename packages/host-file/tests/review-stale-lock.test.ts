// Many takers of one folder whose holder is gone: one gets it.
import { mkdtemp, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { lockFile } from "../src/folder";

/** Reads come back late, by turns, as two processes' reads would: one
 * may act on what it read long after the other has moved on. */
vi.mock("node:fs/promises", async (real) => {
  const fs = await real<typeof import("node:fs/promises")>();
  let n = 0;
  return { ...fs, readFile: async (...a: Parameters<typeof fs.readFile>) => {
    const got = await fs.readFile(...a);
    await new Promise((r) => setTimeout(r, (n++ % 3) * 4));
    return got;
  } };
});

/** A process id no system gives out. */
const GONE = "999999999";

const made: string[] = [];
const folder = async () => {
  made.push(await mkdtemp(join(tmpdir(), "lk-")));
  return made.at(-1)!;
};
afterEach(async () => {
  for (const d of made.splice(0)) await rm(d, { recursive: true,
    force: true });
});

describe("a lock left by a process that is gone", () => {
  it("is taken over by one of many, never two", async () => {
    for (let round = 0; round < 40; round++) {
      const dir = await folder();
      const lock = join(dir, "LOCK");
      await writeFile(lock, GONE);
      const got = await Promise.all(Array.from({ length: 8 },
        () => lockFile(lock)));
      expect(got.filter(Boolean)).toHaveLength(1);
      expect(await readdir(dir)).toEqual(["LOCK"]);
    }
  });
  it("is taken over even when a breaker died halfway", async () => {
    const dir = await folder();
    const lock = join(dir, "LOCK");
    await writeFile(lock, GONE);
    await writeFile(`${lock}.break`, "999999998");
    expect(await lockFile(lock)).toBe(true);
    expect(await lockFile(lock)).toBe(false);
  });
});
