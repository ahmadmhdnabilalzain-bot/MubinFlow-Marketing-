// The host's search doors keep the pack as it is named, folders and all,
// and file its zip where the client's download reads it.
import { existsSync, mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { readZip } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { searchDoors } from "../src";

const order = { client: "c1", id: "S1" } as never;

describe("the host keeps a search pack", () => {
  it("keeps two files of one name in two folders", async () => {
    const out = mkdtempSync(path.join(os.tmpdir(), "pack-"));
    const ports = searchDoors({ ask: async () => "", out,
      store: {} as never });
    await ports.store(order, { "en/guide.md": "a", "ar/guide.md": "b" });
    for (const l of ["en", "ar"]) {
      expect(existsSync(path.join(out, "pack", "c1", "S1", l,
        "guide.md"))).toBe(true);
    }
  });

  it("files the zip for that client's download", async () => {
    process.env["MARKETING_ZIPS_DIR"] = mkdtempSync(
      path.join(os.tmpdir(), "zips-"));
    const ports = searchDoors({ ask: async () => "", out: os.tmpdir(),
      store: {} as never });
    const ref = await ports.storeZip(order, "search-pack.zip",
      Buffer.from("PK-pack"));
    expect(Buffer.from(readZip("c1", ref)!).toString()).toBe("PK-pack");
    expect(readZip("c2", ref)).toBeNull();
  });
});
