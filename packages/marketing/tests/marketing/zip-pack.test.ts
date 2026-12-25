// 5cr, 4qt: a delivery is a pack: website.zip with only the site, and
// beside it the client's hosting PDF, the reports and the README. No
// PDF, no delivery.
import { describe, expect, it } from "vitest";
import {
  marketingSafetyMissing,
  marketingBuildZip, marketingDeliverZip, marketingHostingMissing,
  marketingRecordHosting,
} from "../../src/marketing";
import {
  agent, C, client, PACK, ready, readSite, readZip, reportsFor, RIGHTS,
  SITE, world,
} from "./zip-kit";

const HIDDEN = [...SITE,
  { path: ".htaccess", bytes: Buffer.from("Header set X-A b") },
  { path: "_headers", bytes: Buffer.from("/*\n  X-A: b") }];

async function send(pack: typeof PACK | { host: "cpanel"; pdfs: [] }) {
  const w = await world();
  await ready(w);
  await marketingRecordHosting(w.env, { client: C, jobNumber: w.job,
    host: "none-yet", domain: "demo-bakery.ae",
    registrar: "not yet chosen", dnsHolder: "unknown", at: w.now(),
    by: client });
  const kept: Buffer[] = [];
  const d = await marketingDeliverZip(w.env, agent, { client: C,
    job: w.job, version: 1, name: "Rimal Cafe", files: SITE,
    reports: reportsFor(), rights: RIGHTS, pack,
    pageRate: async () => [],
    keep: (n, b) => { kept.push(b); return `d/${n}`; } });
  return { d, kept };
}

describe("5cr: the delivery pack", () => {
  it("website.zip holds only the site; the PDF sits beside it",
    async () => {
      const { d, kept } = await send(PACK);
      expect(d.ok ? "" : d.message).toBe("");
      const outer = readZip(kept[0] as Buffer);
      expect([...outer.keys()].sort()).toEqual(["README.txt",
        "hosting-en.pdf", "reports/LICENCE.txt",
        "reports/audit-ai-visibility-schema.md", "reports/scan-report.md",
        "website.zip"]);
      expect([...readSite(kept[0] as Buffer).keys()])
        .toEqual(SITE.map((f) => f.path));
    });
  it("is stopped, and nothing kept, without the hosting PDF", async () => {
    const { d, kept } = await send({ host: "cpanel", pdfs: [] });
    expect(!d.ok && d.code).toBe("hosting-guide-missing");
    expect(!d.ok && d.message).toContain("hosting-en.pdf");
    expect(kept).toEqual([]);
  });
  it("asks for the PDF in every language the client chose", () => {
    expect(marketingHostingMissing(["hosting-en.pdf"], ["en", "ar"]))
      .toEqual(["hosting-ar.pdf"]);
  });
  it("carries the settings file of the client's own host only", () => {
    const names = (host: "cpanel" | "cloudflare-pages") => [...readSite(
      marketingBuildZip("X", HIDDEN, { ...PACK, host }).bytes).keys()];
    expect(names("cpanel")).toContain(".htaccess");
    expect(names("cpanel")).not.toContain("_headers");
    expect(names("cloudflare-pages")).toContain("_headers");
    expect(names("cloudflare-pages")).not.toContain(".htaccess");
  });
});

describe("the host's safety file", () => {
  const site = (...paths: string[]) =>
    paths.map((path) => ({ path, bytes: new Uint8Array() }));

  it("is named when the site lacks it", () => {
    expect(marketingSafetyMissing(site("index.html"), "cpanel"))
      .toBe(".htaccess");
    expect(marketingSafetyMissing(site("index.html", ".htaccess"),
      "cloudflare-pages")).toBe("_headers");
  });

  it("passes when the site holds it", () => {
    expect(marketingSafetyMissing(site(".htaccess"), "other"))
      .toBeUndefined();
    expect(marketingSafetyMissing(site("_headers"), "cloudflare-pages"))
      .toBeUndefined();
  });
});
