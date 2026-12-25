import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fetchPinned, listPinned, type Pin } from "../src/materials";
import { readLedger } from "../src/licences";

const body = Buffer.from("a light");
const pin: Pin = { id: "t", kind: "hdri", source: "polyhaven",
  licence: "CC0-1.0", licenceUrl: "https://polyhaven.com/license",
  files: [{ to: ["hdri/", "t.hdr"], url: ["https://x/", "t.hdr"],
    sha: createHash("sha256").update(body).digest("hex") }] };
const cache = () => mkdtempSync(path.join(os.tmpdir(), "pin-"));
const serve = (b: Buffer) => async () => new Response(new Uint8Array(b));

describe("pinned materials", () => {
  it("writes a file whose checksum matches and records it", async () => {
    const c = cache();
    const [f] = await fetchPinned(pin, { cache: c, fetcher: serve(body) });
    expect(readFileSync(f!)).toEqual(body);
    expect(readLedger(c)[0]).toMatchObject({ id: "t", licence: "CC0-1.0" });
  });
  it("refuses a changed file and writes nothing", async () => {
    const c = cache();
    await expect(fetchPinned(pin, { cache: c,
      fetcher: serve(Buffer.from("other")) })).rejects.toThrow(/checksum/);
    expect(existsSync(path.join(c, "hdri/t.hdr"))).toBe(false);
  });
  it("refuses a failed download", async () => {
    await expect(fetchPinned(pin, { cache: cache(), fetcher: async () =>
      new Response("", { status: 403 }) })).rejects.toThrow(/403/);
  });
  it("refuses a path that leaves the cache", async () => {
    const bad = { ...pin, files: [{ ...pin.files[0]!, to: ["../x"] }] };
    await expect(fetchPinned(bad, { cache: cache(), fetcher: serve(body) }))
      .rejects.toThrow(/unsafe/);
  });
  it("lists pins with unique ids, checksums and a free licence", () => {
    const all = listPinned();
    expect(all.length).toBeGreaterThan(30);
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    for (const p of all) {
      expect(["CC0-1.0", "OFL-1.1", "MIT"]).toContain(p.licence);
      for (const f of p.files) expect(f.sha).toMatch(/^[0-9a-f]{64}$/);
    }
  });
});
