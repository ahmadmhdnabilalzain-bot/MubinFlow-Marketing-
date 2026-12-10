import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { auditSite } from "../src/audit-run";
import { findChromium } from "../src/chromium";
import { serveAudit, type AuditSite } from "./kit-audit";

const d = findChromium() !== null ? describe : describe.skip;
let site: AuditSite;
beforeAll(async () => { site = await serveAudit(); });
afterAll(async () => { await site.close(); });

const audit = (cap = 25) => auditSite({ allowLocal: true, seconds: 20,
  cap, files: undefined as never }, `${site.url}/`, [site.host]);
type Rep = Awaited<ReturnType<typeof audit>>;
const has = (r: Rep, code: string, page?: string) =>
  r.findings.some((f) => f.code === code
    && (page === undefined || f.page?.endsWith(page)));

d("the audit of a small local site", () => {
  let r: Rep;
  beforeAll(async () => { r = await audit(); });

  it("reads robots, sitemaps and llms.txt", () => {
    expect(r.files.robots.status).toBe(200);
    expect(r.files.robots.parsed?.sitemaps).toHaveLength(1);
    expect(r.files.sitemaps.map((s) => s.parsed?.kind).sort())
      .toEqual(["index", "urlset"]);
    expect(r.files.llms.parsed?.title).toBe("Sand Cafe");
    expect(r.files.llms.parsed?.sections[0]?.links).toHaveLength(2);
  });

  it("says what each crawler may fetch", () => {
    const by = (t: string) => r.crawlers.find((c) => c.token === t)!;
    expect(by("GPTBot").state).toBe("blocked");
    expect(by("Googlebot").state).toBe("allowed");
    expect(by("ClaudeBot").state).toBe("allowed");
    expect(by("OAI-SearchBot").source).toMatch(/openai/);
  });

  it("crawls rendered pages and follows redirects", () => {
    const at = (p: string) => r.crawl.pages.find((x) =>
      x.address.endsWith(p));
    expect(at("/late")?.status).toBe(200);
    expect(at("/old")?.hops).toEqual([expect.objectContaining(
      { status: 301 })]);
    expect(at("/old")?.finalAddress).toMatch(/\/about$/);
    expect(at("/broken")?.status).toBe(404);
    expect(at("/out")?.refused).toBeTruthy();
    expect(r.crawl.pages.some((p) => p.address.includes("elsewhere")))
      .toBe(false);
    expect(site.paths).not.toContain("/private-area");
  });

  it("names what is wrong, page by page", () => {
    for (const [code, page] of [["sitemap-dead", "/broken"],
      ["sitemap-redirect", "/old"], ["sitemap-noindex", "/noindex"],
      ["sitemap-problem", ""], ["title-duplicate", ""],
      ["jsonld-parse", "/"], ["jsonld-missing", "/"],
      ["hreflang-no-return", "/"], ["hreflang-relative", "/ar"],
      ["page-status", "/broken"]] as const) {
      expect(has(r, code, page || undefined), `${code} ${page}`)
        .toBe(true);
    }
    expect(r.findings[0]!.level).toBe("fix");
    expect(r.note).toMatch(/within the rules we hold/);
  });

  it("stops at the page cap", async () => {
    const small = await audit(2);
    expect(small.crawl.pages).toHaveLength(2);
    expect(small.crawl.capped).toBe(true);
    expect(has(small, "crawl-capped")).toBe(true);
  });
});
