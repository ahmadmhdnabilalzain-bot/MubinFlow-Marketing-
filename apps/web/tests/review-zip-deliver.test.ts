// Review round 3 (w-review web): a delivered website order holds the
// handover files, and the QA gate over the delivered bundle can stop
// the delivery. The free scripted proof of the same is
// docs/verification/review-web.txt.
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { marketingRecordAsset } from "@payroll/marketing/marketing";
import { readZip } from "../src/server/zip-store";
import { deliverSiteZip } from "../src/server/zip-deliver";
import { clearLook } from "../../../tools/lib/cheap-look/site.mjs";
import type { HostKit } from "../src/server/kit";
import {
  C, ready, readSite, world, PACK,
} from "../../../packages/marketing/tests/marketing/zip-kit";

const PAGE = Buffer.from("<!doctype html>\n<html lang=\"en\" dir=\"ltr\">"
  + "<head><title>Rimal Cafe</title><style>body{margin:24px;"
  + "background:#f4f1ea;color:#14211c;font-family:Inter,sans-serif;"
  + "line-height:1.5}h1{font-size:48px;line-height:1.1;text-wrap:balance}"
  + "</style></head><body><h1>Rimal Cafe</h1>"
  + "<p>Rimal Cafe serves coffee and breakfast in Dubai, every day.</p>"
  + "</body></html>");
const SITE = [{ path: "index.html", bytes: PAGE },
  { path: "rimal-cafe-hero-picture.png", bytes: Buffer.from([0x89, 0x50]) }];
const REPORTS = { scan: "x".repeat(200), audit: "y".repeat(200) };
const dir = mkdtempSync(path.join(tmpdir(), "zips-"));
beforeAll(() => { process.env["MARKETING_ZIPS_DIR"] = dir; });

async function set() {
  const w = await world();
  await ready(w);
  await w.store.create(C, "job-hosting", { client: C, jobNumber: w.job,
    host: "none-yet", domain: "rimal-cafe.ae",
    registrar: "not yet chosen", dnsHolder: "unknown", at: w.now(),
    by: { kind: "client", id: "u-1" } });
  await marketingRecordAsset(w.store, { client: C, jobNumber: w.job,
    path: "rimal-cafe-hero-picture.png", origin: "made",
    model: "nano_banana_3", route: "fal", loop: "loop-0002", at: w.now() });
  return { w, k: { ports: { store: w.store } } as unknown as HostKit };
}

const NO_FAULT = async () => [] as string[];

describe("a delivered website order", () => {
  it("holds every handover file and passed the QA gate", async () => {
    const { w, k } = await set();
    const seen: string[] = [];
    const d = await deliverSiteZip(k, { pack: PACK, look: clearLook,
      client: C, job: w.job, version: 1,
      name: "Rimal Cafe", files: SITE, reports: REPORTS, pageRate: NO_FAULT,
      qa: async (f) => { seen.push(path.basename(f)); return []; } });
    expect(d.ok ? "" : d.message).toBe("");
    if (!d.ok) return;
    expect(seen).toEqual(["index.html"]);
    const sent = readSite(Buffer.from(readZip(C, d.delivery.stored)!));
    for (const f of ["robots.txt", "sitemap.xml", "llms.txt",
      "llms-full.txt", "404.html"]) expect(sent.has(f), f).toBe(true);
  });
  it("is not delivered when the QA gate finds a fault", async () => {
    const { w, k } = await set();
    const before = readdirSync(dir).length;
    const d = await deliverSiteZip(k, { pack: PACK, look: clearLook,
      client: C, job: w.job, version: 1,
      name: "Rimal Cafe", files: SITE, reports: REPORTS, pageRate: NO_FAULT,
      qa: async () => ["390 px: control covered: <button>"] });
    expect(!d.ok && d.code).toBe("qa-gate");
    expect(!d.ok && d.message).toMatch(/index\.html: 390 px/);
    expect(readdirSync(dir).length).toBe(before);
  });
  it("stops a dead link with the real QA gate", async () => {
    const { w, k } = await set();
    const page = Buffer.from(PAGE.toString()
      .replace("</body>", "<a href=\"gone.html\">Menu</a></body>"));
    const d = await deliverSiteZip(k, { pack: PACK, look: clearLook,
      client: C, job: w.job,
      version: 1, name: "Rimal Cafe", reports: REPORTS, pageRate: NO_FAULT,
      files: [{ path: "index.html", bytes: page }, ...SITE.slice(1)] });
    expect(!d.ok && d.code).toBe("qa-gate");
  });
  it("is held by the real page check without a graphics card",
    async () => {
      const { w, k } = await set();
      const d = await deliverSiteZip(k, { pack: PACK, look: clearLook,
      client: C, job: w.job,
        version: 1, name: "Rimal Cafe", files: SITE, reports: REPORTS,
        qa: async () => [] });
      expect(!d.ok && d.code).toBe("page-rate");
      expect(!d.ok && d.message).toMatch(/not measured on a graphics card/);
    }, 120_000);
  it("runs the real QA gate when none is given", async () => {
    const { w, k } = await set();
    const d = await deliverSiteZip(k, { pack: PACK, look: clearLook,
      client: C, job: w.job, version: 1,
      name: "Rimal Cafe", files: SITE, reports: REPORTS,
      pageRate: NO_FAULT });
    expect(d.ok ? "" : d.message).toBe("");
  });
});
