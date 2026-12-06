import { describe, expect, it } from "vitest";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { openFileFiles } from "../src/files";
import { tempDir } from "./kit";

const clock = { now: async () => ({ ok: true as const,
  instant: "2026-12-06T09:00:00.000Z" }) } as never;

describe("files written at the same time", () => {
  it("three parallel puts of the same bytes all succeed", async () => {
    const dir = await tempDir();
    const files = openFileFiles(dir, clock);
    const bytes = new Uint8Array(2 * 1024 * 1024).fill(7);
    const put = () => files.put("demo-bakery", { purpose: "media", bytes,
      extension: "bin" });
    const all = await Promise.all([put(), put(), put()]);
    expect(all.every((x) => x.ok)).toBe(true);
    const refs = new Set(all.map((x) => (x as { ref: string }).ref));
    expect(refs.size).toBe(1);
    const ref = [...refs][0]!;
    const back = await files.read("demo-bakery", ref);
    expect(back.ok && back.bytes.length).toBe(bytes.length);
    const left = await readdir(join(dir, "demo-bakery", "media"));
    expect(left.filter((n) => n.endsWith(".tmp"))).toEqual([]);
  });
});
