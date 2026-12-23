import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import { findingsOf } from "../src/audit-findings";
import { auditSite } from "../src/audit-run";
import { findChromium } from "../src/chromium";

const page = { address: "https://a.example/", status: 200, hops: [],
  finalAddress: "https://a.example/", title: "t", robotsMark: null,
  lang: "en", links: [], words: 1, jsonld: [], refused: null };

describe("review-audit-findings: a canonical that is no address", () => {
  it("does not end the audit", () => {
    const files = { robots: { status: 404, parsed: null }, sitemaps: [],
      llms: { status: 404, parsed: null } };
    expect(() => findingsOf(files, { skipped: [], capped: false, pages: [
      { ...page, canonical: "http://[", hreflang: [
        { lang: "en", href: "https://a.example/" }] }] })).not.toThrow();
  });
});

const d = findChromium() !== null ? describe : describe.skip;
d("review-audit-robots: robots.txt that the server cannot give", () => {
  it("bars the crawl, as the standard says", async () => {
    const asked: string[] = [];
    const s = createServer((q, r) => {
      asked.push(q.url!);
      r.writeHead(q.url === "/robots.txt" ? 503 : 200,
        { "content-type": "text/html" });
      r.end("<title>x</title>");
    });
    await new Promise<void>((ok) => s.listen(0, "127.0.0.1", ok));
    const url = `http://127.0.0.1:${(s.address() as AddressInfo).port}/`;
    const r = await auditSite({ allowLocal: true, seconds: 20,
      files: undefined as never }, url, ["127.0.0.1"]);
    s.close();
    expect(r.crawl.pages).toEqual([]);
    expect(asked).not.toContain("/");
  });
});
