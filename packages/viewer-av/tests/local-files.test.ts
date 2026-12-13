import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { localFiles } from "../src";

describe("localFiles", () => {
  const root = mkdtempSync(path.join(tmpdir(), "av-local-"));
  mkdirSync(path.join(root, "a"));
  writeFileSync(path.join(root, "a", "m0.mp4"), "film");
  const files = localFiles(root);
  it("reads a file under the root", async () => {
    const r = await files.read("c", "a/m0.mp4");
    expect(r.ok && Buffer.from(r.bytes).toString()).toBe("film");
  });
  it("refuses a path outside the root and a missing file", async () => {
    expect((await files.read("c", "../x")).ok).toBe(false);
    const m = await files.read("c", "a/none.mp4");
    expect(!m.ok && m.code).toBe("not-found");
  });
  it("only reads", async () => {
    const r = await files.put("c", { purpose: "media",
      bytes: new Uint8Array() });
    expect(r.ok).toBe(false);
  });
});
