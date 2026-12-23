// WU-6: the reports of a website zip are made from the finished site
// with the real readers (ai-visibility, schema-ld) and the page checks
// and the audit behind a replaceable tool, so no test starts a browser.
import { describe, expect, it } from "vitest";
import {
  buildSiteReports, jsonLdOf, scanMarkdown, serveSite, visibilityMarkdown,
  type ReportTools,
} from "../src/server/site-reports";

const enc = (s: string) => new TextEncoder().encode(s);
const LD = JSON.stringify({ "@context": "https://schema.org",
  "@type": "Cafe", name: "Rimal Cafe" });
const SITE = [
  { path: "index.html", bytes: enc("<html lang=\"en\"><head><title>R"
    + "imal Cafe</title><script type=\"application/ld+json\">" + LD
    + "</script></head><body><h1>Rimal Cafe</h1></body></html>") },
  { path: "assets/logo.svg", bytes: enc("<svg/>") }];

const tools = (log: string[]): ReportTools => ({
  check: async (o) => { log.push(`check ${o.url} ${o.lang} ${o.allowLocal}`);
    return { checks: [{ id: "voids", status: "PASS", evidence: "ok",
      never: ["L1"] }, { id: "states", status: "FAIL", evidence: "a | b",
      never: [] }], pictures: [], frames: [], notes: ["a note"] }; },
  audit: async (u) => { log.push(`audit ${u}`);
    return "# Website audit\n\n_Nothing found._\n"; },
});

describe("WU-6: the site reports", () => {
  it("serves the files on this machine, index at the root", async () => {
    const { url, server } = await serveSite(SITE);
    try {
      expect(url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/$/);
      expect(await (await fetch(url)).text()).toContain("Rimal Cafe");
      expect((await fetch(`${url}nope`)).status).toBe(404);
    } finally { server.close(); }
  });
  it("makes the scan report and the audit report with the tools",
    async () => {
      const log: string[] = [];
      const r = await buildSiteReports("Rimal Cafe", SITE, tools(log));
      expect(log.map((l) => l.split(" ")[0])).toEqual(["check", "audit"]);
      expect(log[0]).toContain("en true");
      expect(r.scan).toContain("# Scan report: Rimal Cafe");
      expect(r.scan).toContain("| voids | PASS |");
      expect(r.scan).toContain("fail 1");
      expect(r.audit).toContain("# Audit, smart-answer visibility and schema "
        + "report: Rimal Cafe");
      expect(r.audit).toContain("## Smart-answer visibility");
      expect(r.audit).toContain("Readiness score:");
      expect(r.audit).toContain("## Schema (JSON-LD)");
      expect(r.audit).toContain("block 1: ");
      // the reading address of this machine is never in a report
      expect(r.scan + r.audit).not.toContain("127.0.0.1");
      expect(r.audit).toContain("(your site)/");
    });
  it("reads the JSON-LD of a page, a bad block as null", () => {
    expect(jsonLdOf("<script type=\"application/ld+json\">{\"a\":1}"
      + "</script><script type=\"application/ld+json\">{</script>"))
      .toEqual([{ a: 1 }, null]);
  });
  it("says so when no page has structured data", () => {
    const v = visibilityMarkdown([{ path: "index.html",
      bytes: enc("<html><body>x</body></html>") }], "http://h/",
    { status: 404, text: null });
    expect(v).toContain("No structured data found");
  });
  it("planted: a tool that cannot run stops the reports", async () => {
    const bad: ReportTools = { ...tools([]), check: async () => {
      throw new Error("no Chromium was found on this machine"); } };
    await expect(buildSiteReports("X", SITE, bad)).rejects.toThrow(
      /Chromium/);
  });
  it("a site with no page cannot be read", async () => {
    await expect(buildSiteReports("X", [SITE[1]!], tools([])))
      .rejects.toThrow(/no page/);
  });
  it("the scan table keeps a pipe in evidence from breaking a row", () => {
    const m = scanMarkdown("X", { checks: [{ id: "a", status: "INFO",
      evidence: "x | y", never: [] }], pictures: [], frames: [],
    notes: [] });
    expect(m).toContain("| a | INFO | x / y | - |");
  });
});
