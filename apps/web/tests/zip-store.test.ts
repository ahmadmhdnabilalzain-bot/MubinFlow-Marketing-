// The delivered zip is kept durably (LEDGER 4qt): one file named by its
// sha256 in the host's zip folder, read back only for its own client
// and only while it still hashes to its name. Delivered through the
// package's own delivery, so the record and the file agree.
import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { keepZip, readZip } from "../src/server/zip-store";
import { deliverSiteZip } from "../src/server/zip-deliver";
import type { HostKit } from "../src/server/kit";
import {
  C, ready, SITE, world,
} from "../../../packages/marketing/tests/marketing/zip-kit";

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
  it("delivers through the package and keeps the zip in the folder",
    async () => {
      const w = await world();
      await ready(w);
      const none = await w.store.create(C, "job-hosting", { client: C,
        jobNumber: w.job, host: "none-yet", registrar: "not yet chosen",
        dnsHolder: "unknown", at: w.now(),
        by: { kind: "client", id: "u-1" } });
      expect(none.ok).toBe(true);
      const k = { ports: { store: w.store } } as unknown as HostKit;
      const d = await deliverSiteZip(k, { client: C, job: w.job,
        version: 1, name: "Rimal Cafe", files: SITE,
        licences: [{ path: "assets/logo.svg", holder: "the client",
          licence: "Made for this client; commercial use" }],
        reports: { scan: "x".repeat(200), audit: "y".repeat(200) } });
      expect(d.ok ? "" : d.message).toBe("");
      if (!d.ok) return;
      const rec = d.delivery;
      expect(rec.stored).toMatch(/^zips\/[^/]+\/[0-9a-f]{64}\.zip$/);
      const bytes = readZip(C, rec.stored)!;
      expect(sha(bytes)).toBe(rec.sha256);
      expect(bytes.length).toBe(rec.bytes);
    });
});
