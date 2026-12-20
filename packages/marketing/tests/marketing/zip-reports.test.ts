// Rival rows WU-6: every website zip carries the licence note, the
// site's scan report and the audit, AI-visibility and schema report; a
// delivery without any of them is refused.
import { describe, expect, it } from "vitest";
import {
  marketingBuildZip, marketingDeliverZip, marketingLicenceMissing,
  marketingRecordHosting, MARKETING_REPORT_PATHS,
} from "../../src/marketing";
import {
  agent, C, client, ready, readZip, reportsFor, SITE, world,
} from "./zip-kit";

const send = async (reports: ReturnType<typeof reportsFor> | undefined) => {
  const w = await world();
  await ready(w);
  await marketingRecordHosting(w.env, { client: C, jobNumber: w.job,
    host: "none-yet", registrar: "not yet chosen", dnsHolder: "unknown",
    at: w.now(), by: client });
  const kept = new Map<string, Buffer>();
  const d = await marketingDeliverZip(w.env, agent, { client: C,
    job: w.job, version: 1, name: "Rimal Cafe", files: SITE,
    reports: reports as never,
    keep: (n, b) => { kept.set(n, b); return `d/${n}`; } });
  return { d, kept, w };
};

describe("WU-6: the reports in every website zip", () => {
  it("a delivered zip holds the licence note, the scan report and "
    + "the audit report, and the README lists them", async () => {
    const { d, kept, w } = await send(reportsFor(SITE));
    expect(d.ok ? "" : d.message).toBe("");
    const zip = readZip(kept.get(`${w.job}-v1.zip`) as Buffer);
    for (const p of MARKETING_REPORT_PATHS) expect(zip.has(p)).toBe(true);
    const note = zip.get("reports/LICENCE.txt") as string;
    expect(note).toContain("assets/logo.svg");
    expect(note).toContain("Licence:");
    const readme = zip.get("README.txt") as string;
    expect(readme).toContain("reports/scan-report.md");
  });
  it("planted: a missing scan report fails the delivery", async () => {
    const r = { ...reportsFor(SITE), scan: "" };
    const { d } = await send(r);
    expect(d.ok).toBe(false);
    if (!d.ok) {
      expect(d.code).toBe("reports-missing");
      expect(d.message).toContain("scan report");
    }
  });
  it("planted: a missing audit report fails the delivery", async () => {
    const { d } = await send({ ...reportsFor(SITE), audit: "  " });
    expect(d.ok).toBe(false);
    if (!d.ok) expect(d.message).toContain("audit, AI-visibility");
  });
  it("planted: an asset with no licence line fails the delivery",
    async () => {
      const { d } = await send({ ...reportsFor(SITE), licences: [] });
      expect(d.ok).toBe(false);
      if (!d.ok) expect(d.message).toContain("assets/logo.svg");
    });
  it("planted: no reports at all fails the delivery", async () => {
    const { d } = await send(undefined);
    expect(d.ok).toBe(false);
    if (!d.ok) expect(d.code).toBe("reports-missing");
  });
  it("an empty licence or holder counts as no line", () => {
    const l = [{ path: "assets/logo.svg", licence: " ", holder: "x" }];
    expect(marketingLicenceMissing(SITE, l)).toEqual(["assets/logo.svg"]);
  });
  it("a site with a reports folder of its own is refused", () => {
    expect(() => marketingBuildZip("X", [...SITE, { path: "reports/a.md",
      bytes: Buffer.from("x") }])).toThrow(/reports/);
  });
});
