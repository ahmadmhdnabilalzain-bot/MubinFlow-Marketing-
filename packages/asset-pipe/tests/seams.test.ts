import { mkdtempSync, existsSync, readFileSync } from "node:fs";
import { deflateRawSync } from "node:zlib";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  connectPaidModel, fetchAmbientCgMaterial, fetchPolyHavenHdri,
  paidModel, PaidModelRefused, readLedger, type Fetcher,
} from "../src/index";

describe("paidModel seam", () => {
  it("refuses until the owner connects a service", async () => {
    await expect(paidModel({ provider: "any", prompt: "a chair" }))
      .rejects.toBeInstanceOf(PaidModelRefused);
    connectPaidModel(async () => new Uint8Array([1]));
    expect((await paidModel({ provider: "any" })).length).toBe(1);
    connectPaidModel(null);
    await expect(paidModel({ provider: "any" }))
      .rejects.toBeInstanceOf(PaidModelRefused);
  });
});

function zip(files: Record<string, string>): Buffer {
  const parts: Buffer[] = [], central: Buffer[] = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = deflateRawSync(Buffer.from(text));
    const nm = Buffer.from(name);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0);
    lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(data.length, 18);
    lh.writeUInt32LE(text.length, 22);
    lh.writeUInt16LE(nm.length, 26);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0);
    ch.writeUInt16LE(8, 10);
    ch.writeUInt32LE(data.length, 20);
    ch.writeUInt32LE(text.length, 24);
    ch.writeUInt16LE(nm.length, 28);
    ch.writeUInt32LE(offset, 42);
    parts.push(lh, nm, data);
    central.push(ch, nm);
    offset += lh.length + nm.length + data.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(central.length / 2, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, cd, end]);
}

const respond = (body: Buffer | string): Response =>
  new Response(typeof body === "string" ? body : new Uint8Array(body));

describe("CC0 fetch into the cache", () => {
  it("saves a Poly Haven HDRI and records its licence", async () => {
    const cache = mkdtempSync(path.join(tmpdir(), "cache-"));
    const seen: string[] = [];
    const fetcher: Fetcher = async (url) => {
      seen.push(url);
      return url.includes("api.polyhaven.com")
        ? respond(JSON.stringify({ hdri: { "1k": { hdr: {
          url: "https://dl.polyhaven.org/x_1k.hdr" } } } }))
        : respond("HDRDATA");
    };
    const rec = await fetchPolyHavenHdri("studio_small_03", "1k",
      { cache, fetcher });
    expect(rec.licence).toBe("CC0-1.0");
    expect(readFileSync(path.join(cache, rec.file), "utf8"))
      .toBe("HDRDATA");
    expect(readLedger(cache).map((r) => r.id)).toEqual(["studio_small_03"]);
    expect(seen.length).toBe(2);
  });

  it("keeps only the maps it needs from an ambientCG zip", async () => {
    const cache = mkdtempSync(path.join(tmpdir(), "cache-"));
    const body = zip({ "Rock_1K-JPG_Color.jpg": "c",
      "Rock_1K-JPG_Displacement.jpg": "d", "Rock_1K-JPG_NormalGL.jpg": "n" });
    const recs = await fetchAmbientCgMaterial("Rock", "1K",
      { cache, fetcher: async () => respond(body) });
    expect(recs.length).toBe(2);
    for (const r of recs) expect(existsSync(path.join(cache, r.file)))
      .toBe(true);
    expect(readLedger(cache).every((r) => r.source === "ambientcg"))
      .toBe(true);
  });

  it("rejects an unsafe asset id before any request", async () => {
    const fetcher: Fetcher = async () => { throw new Error("no network"); };
    await expect(fetchPolyHavenHdri("../etc", "1k",
      { cache: "x", fetcher })).rejects.toThrow("unsafe");
  });
});
