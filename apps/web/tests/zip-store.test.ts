// The delivered zip is kept durably (LEDGER 4qt): one file named by its
// sha256 in the host's zip folder, read back only for its own client
// and only while it still hashes to its name. Delivered through the
// package's own delivery, so the record and the file agree.
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { marketingRecordAsset } from "@payroll/marketing/marketing";
import { keepZip, readZip } from "../src/server/zip-store";
import { deliverSiteZip } from "../src/server/zip-deliver";
import { clearLook } from "../../../tools/lib/cheap-look/site.mjs";
import type { HostKit } from "../src/server/kit";
import {
  C, ready, readSite, SITE, world, PACK,
} from "../../../packages/marketing/tests/marketing/zip-kit";

// A page as the build makes it: a head, a title and a description. The
// kit's own site has no head, so the layer cannot be written into it.
const PAGE = Buffer.from("<!doctype html>\n<html lang=\"en\" dir=\"ltr\">"
  + "<head><title>Rimal Cafe</title><style>body{margin:24px;"
  + "background:#f4f1ea;color:#14211c;font-family:Inter,sans-serif;"
  + "line-height:1.5}h1{font-size:48px;line-height:1.1;text-wrap:balance}"
  + "</style></head><body><h1>Rimal Cafe</h1>"
  + "<p>Rimal Cafe serves coffee and breakfast in Dubai, every day.</p>"
  + "</body></html>");
const SITE_OK = [{ path: "index.html", bytes: PAGE }, ...SITE.slice(1),
  { path: "rimal-cafe-hero-picture.png", bytes: Buffer.from([0x89, 0x50]) }];

const dir = mkdtempSync(path.join(tmpdir(), "zips-"));
beforeAll(() => { process.env["MARKETING_ZIPS_DIR"] = dir; });
const sha = (b: Uint8Array) => createHash("sha256").update(b)
  .digest("hex");

describe("the zip folder", () => {
  it("keeps a zip once, named by its hash, and reads it back", () => {
    const bytes = Buffer.from("PK-one");
    const ref = keepZip("kestrel", bytes);
    expect(ref).toBe(`zips/kestrel/${sha(bytes)}.zip`);
    expect(keepZip("kestrel", bytes)).toBe(ref);
    expect(readdirSync(path.join(dir, "kestrel")).filter((f) =>
      f.endsWith(".zip"))).toHaveLength(1);
    expect(Buffer.from(readZip("kestrel", ref)!)).toEqual(bytes);
  });
  it("gives a zip to its own client only", () => {
    const ref = keepZip("kestrel", Buffer.from("PK-two"));
    expect(readZip("olive", ref)).toBeNull();
    expect(readZip("kestrel", ref.replace("kestrel", "olive")))
      .toBeNull();
  });
  it("refuses a reference that wanders or a file that changed", () => {
    expect(readZip("kestrel", "zips/kestrel/../../x.zip")).toBeNull();
    expect(readZip("kestrel", "/etc/passwd")).toBeNull();
    const ref = keepZip("kestrel", Buffer.from("PK-three"));
    writeFileSync(path.join(dir, ref.slice(5)), "tampered");
    expect(readZip("kestrel", ref)).toBeNull();
  });
  it("refuses a client id that could leave the folder", () => {
    expect(() => keepZip("../up", Buffer.from("x"))).toThrow();
  });
});

describe("the host's delivery", () => {
  it("with no domain named it refuses and tells the client once",
    async () => {
      const w = await world();
      await ready(w);
      await w.store.create(C, "job-hosting", { client: C,
        jobNumber: w.job, host: "none-yet", registrar: "not yet chosen",
        dnsHolder: "unknown", at: w.now(),
        by: { kind: "client", id: "u-1" } });
      const k = { ports: { store: w.store } } as unknown as HostKit;
      const i = { client: C, job: w.job, version: 1, name: "Rimal Cafe",
        pageRate: async () => [],
        files: SITE, reports: { scan: "x".repeat(200),
          audit: "y".repeat(200) } };
      for (const n of [1, 2]) {
        const d = await deliverSiteZip(k, { pack: PACK, ...i,
          look: clearLook });
        expect(!d.ok && d.code, `try ${n}`).toBe("origin-unknown");
      }
      const sent = await w.store.list(C, "client-message");
      expect(sent.ok && sent.records.filter((x) => (x.record as {
        reason: string }).reason === "origin-needed")).toHaveLength(1);
      expect(readdirSync(dir).filter((f) => f.includes(C))).toEqual([]);
    });
  it("a word that is not a domain is told to the client, and refused",
    async () => {
      const w = await world();
      await ready(w);
      await w.store.create(C, "job-hosting", { client: C,
        jobNumber: w.job, host: "none-yet", domain: "Not yet",
        registrar: "not yet chosen", dnsHolder: "unknown", at: w.now(),
        by: { kind: "client", id: "u-1" } });
      const k = { ports: { store: w.store } } as unknown as HostKit;
      const d = await deliverSiteZip(k, { pack: PACK, look: clearLook,
      client: C, job: w.job,
        version: 1, name: "Rimal Cafe", files: SITE,
        pageRate: async () => [],
        reports: { scan: "x".repeat(200), audit: "y".repeat(200) } });
      expect(!d.ok && d.code).toBe("origin-invalid");
      const sent = await w.store.list(C, "client-message");
      expect(sent.ok && sent.records.map((x) => (x.record as {
        reason: string }).reason)).toContain("origin-invalid");
    });
  it("delivers through the package and keeps the zip in the folder",
    async () => {
      const w = await world();
      await ready(w);
      const none = await w.store.create(C, "job-hosting", { client: C,
        jobNumber: w.job, host: "none-yet", domain: "rimal-cafe.ae",
        registrar: "not yet chosen", dnsHolder: "unknown", at: w.now(),
        by: { kind: "client", id: "u-1" } });
      // the hero picture the build copied beside index.html is an asset
      // of the site like any other, and has its record
      const hero = await marketingRecordAsset(w.store, { client: C,
        jobNumber: w.job, path: "rimal-cafe-hero-picture.png",
        origin: "made", model: "nano_banana_3", route: "fal",
        loop: "loop-0002", at: w.now() });
      expect(hero.ok).toBe(true);
      expect(none.ok).toBe(true);
      const k = { ports: { store: w.store } } as unknown as HostKit;
      const d = await deliverSiteZip(k, { pack: PACK, look: clearLook,
      client: C, job: w.job,
        version: 1, name: "Rimal Cafe", files: SITE_OK,
        pageRate: async () => [],
        reports: { scan: "x".repeat(200), audit: "y".repeat(200) } });
      expect(d.ok ? "" : d.message).toBe("");
      if (!d.ok) return;
      const rec = d.delivery;
      expect(rec.stored).toMatch(/^zips\/[^/]+\/[0-9a-f]{64}\.zip$/);
      const bytes = readZip(C, rec.stored)!;
      expect(sha(bytes)).toBe(rec.sha256);
      // the domain the client named is in the site that went out (4tc)
      const sent = readSite(Buffer.from(bytes));
      expect(sent.get("robots.txt")).toContain("rimal-cafe.ae");
      expect(sent.get("sitemap.xml")).toContain("https://rimal-cafe.ae/");
      expect(sent.get("index.html")).toMatch(new RegExp('og:image"\\s+'
        + 'content="https://rimal-cafe\\.ae/rimal-cafe-hero-picture\\.png"'));
      expect(bytes.length).toBe(rec.bytes);
    });
});
