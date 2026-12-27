// A file is kept under its own bytes' name: no second write puts other
// bytes there, and bytes changed underneath are never handed out.
import { describe, expect, it } from "vitest";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { openFileFiles } from "../src/files";
import { tempDir } from "./kit";

const clock = { now: async () => ({ ok: true as const,
  instant: "2026-12-21T09:00:00.000Z" }) } as never;
const C = "demo-bakery";
const bytes = (s: string) => new TextEncoder().encode(s);

describe("a file's name binds its bytes", () => {
  it("puts other bytes under another name, and refuses a swap", async () => {
    const dir = await tempDir();
    const files = openFileFiles(dir, clock);
    const put = (s: string) => files.put(C, { purpose: "preview",
      bytes: bytes(s), extension: "png" });
    const a = await put("picture A"), b = await put("picture B");
    if (!a.ok || !b.ok) throw new Error("not stored");
    expect(b.ref).not.toBe(a.ref);
    const held = await files.read(C, a.ref);
    expect(held.ok && new TextDecoder().decode(held.bytes))
      .toBe("picture A");
    await writeFile(join(dir, a.ref), "picture B");
    expect((await files.read(C, a.ref)).ok).toBe(false);
    expect((await files.publicAddress(C, a.ref, 60)).ok).toBe(false);
  });
});
