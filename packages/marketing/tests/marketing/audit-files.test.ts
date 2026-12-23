// A stored file that is only looked at leaves no stream open and no
// work folder behind.
import { mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { createReadStream, type ReadStream } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingFileSize, marketingFileThere, marketingLocalFile,
  marketingStreamFiles, type FileBackend,
} from "../../src/marketing";

const REF = `demo/media/${"a".repeat(24)}.png`;
const clock = { now: async () => ({ ok: true as const,
  instant: "2026-12-06T09:00:00.000Z" }) };

function rig() {
  const dir = mkdtempSync(join(tmpdir(), "audit-files-"));
  const path = join(dir, "x.png");
  writeFileSync(path, Buffer.alloc(300_000, 1));
  const opened: ReadStream[] = [];
  const open = () => {
    const s = createReadStream(path);
    opened.push(s);
    return { stream: s, size: 300_000 };
  };
  const b = { open: async () => open(),
    openRange: async () => open() } as unknown as FileBackend;
  const files = marketingStreamFiles(b, clock as never);
  const closed = () => opened.every((s) => s.destroyed);
  return { files: files as never, engine: files, opened, closed };
}

describe("a file only looked at", () => {
  it("closes the stream when asked whether it is there", async () => {
    const r = rig();
    expect(await marketingFileThere(r.files, "demo", REF)).toBe(true);
    expect(await marketingFileSize(r.files, "demo", REF)).toBe(300_000);
    expect(r.opened.length).toBeGreaterThan(0);
    expect(r.closed()).toBe(true);
  });
  it("closes the stream of a refused part", async () => {
    const r = rig();
    const a = await r.engine.readStream("demo", REF,
      { start: 0, end: 900_000 });
    expect(a.ok).toBe(false);
    expect(r.opened.length).toBeGreaterThan(0);
    expect(r.closed()).toBe(true);
  });
});

describe("marketingLocalFile", () => {
  it("answers a failed read and leaves no folder", async () => {
    const root = mkdtempSync(join(tmpdir(), "audit-local-"));
    const files = { read: async () => { throw new Error("gone"); },
      readToFile: async () => { throw new Error("gone"); } };
    const a = await marketingLocalFile(files as never, "demo", REF, root);
    expect(a.ok).toBe(false);
    expect(readdirSync(root)).toEqual([]);
  });
});
