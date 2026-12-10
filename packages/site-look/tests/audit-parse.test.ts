import { describe, expect, it } from "vitest";
import { checkHreflang } from "../src/audit-hreflang";
import { checkJsonLd } from "../src/audit-jsonld";
import { parseLlms } from "../src/audit-llms";
import {
  allowed, crawlerReport, matches, parseRobots, readStatus,
} from "../src/audit-robots";
import { parseSitemap } from "../src/audit-sitemap";

describe("robots.txt by RFC 9309", () => {
  const r = parseRobots(`User-agent: *
Disallow: /a
Allow: /a/open
Disallow: /*.pdf$
User-agent: GPTBot
User-agent: ClaudeBot
Disallow: /
Sitemap: https://x.test/s.xml`);

  it("takes the longest match, and a group by its token", () => {
    expect(allowed(r, "Googlebot", "/a/x")).toBe(false);
    expect(allowed(r, "Googlebot", "/a/open/x")).toBe(true);
    expect(allowed(r, "Googlebot", "/f.pdf")).toBe(false);
    expect(allowed(r, "Googlebot", "/f.pdf?x=1")).toBe(true);
    expect(allowed(r, "gptbot", "/")).toBe(false);
    expect(allowed(r, "ClaudeBot", "/z")).toBe(false);
    expect(r.sitemaps).toEqual(["https://x.test/s.xml"]);
  });

  it("lets Allow win a tie, and an empty Disallow allows", () => {
    const t = parseRobots("User-agent: *\nDisallow: /p\nAllow: /p");
    expect(allowed(t, "x", "/p")).toBe(true);
    expect(allowed(parseRobots("User-agent: *\nDisallow:"), "x", "/q"))
      .toBe(true);
    expect(matches("/a*b$", "/aXXb")).toBe(true);
    expect(matches("/a*b$", "/aXXbc")).toBe(false);
  });

  it("reads the status as the RFC says", () => {
    expect(readStatus(200)).toBe("rules");
    expect(readStatus(404)).toBe("none-all-allowed");
    expect(readStatus(503)).toBe("unreachable-all-disallowed");
  });

  it("reports each named crawler, with its source", () => {
    const rep = crawlerReport(r, ["/", "/a/x"]);
    const by = (t: string) => rep.find((c) => c.token === t)!;
    expect(by("GPTBot").state).toBe("blocked");
    expect(by("Googlebot")).toMatchObject({ state: "partly",
      blockedPaths: ["/a/x"] });
    expect(by("GPTBot").source).toMatch(/2026-12-10/);
  });
});

describe("sitemaps", () => {
  const hosts = ["x.test"];
  it("reads a urlset with language links and finds the faults", () => {
    const s = parseSitemap(`<urlset xmlns:xhtml="h"><url>
<loc>https://x.test/a?b=1&amp;c=2</loc><lastmod>2026-01-02</lastmod>
<xhtml:link rel="alternate" hreflang="ar" href="https://x.test/ar"/>
</url><url><loc>https://other.test/b</loc><lastmod>yesterday</lastmod>
</url><url><loc>https://x.test/a?b=1&amp;c=2</loc></url></urlset>`, hosts);
    expect(s.kind).toBe("urlset");
    expect(s.entries[0]).toMatchObject({ loc: "https://x.test/a?b=1&c=2",
      alternates: [{ lang: "ar", href: "https://x.test/ar" }] });
    expect(s.problems.join("|")).toMatch(/other\.test.*not one of/);
    expect(s.problems.join("|")).toMatch(/lastmod "yesterday"/);
    expect(s.problems.join("|")).toMatch(/more than once/);
  });

  it("reads an index and refuses what is not a sitemap", () => {
    const i = parseSitemap("<sitemapindex><sitemap><loc>https://x.test/m"
      + ".xml</loc></sitemap></sitemapindex>", hosts);
    expect(i).toMatchObject({ kind: "index", problems: [] });
    expect(parseSitemap("<html></html>", hosts).kind).toBe("bad");
  });
});

describe("language links", () => {
  const en = { address: "https://x.test/", canonical: null, links: [
    { lang: "en", href: "https://x.test/" },
    { lang: "ar-AE", href: "https://x.test/ar" },
    { lang: "x-default", href: "https://x.test/" }] };
  it("passes a set that return each other", () => {
    const ar = { address: "https://x.test/ar", canonical: null,
      links: en.links };
    expect(checkHreflang([en, ar])).toEqual([]);
  });
  it("finds a missing return, a bad code and a relative link", () => {
    const ar = { address: "https://x.test/ar", canonical: null,
      links: [{ lang: "ar", href: "/ar" },
        { lang: "english", href: "https://x.test/e" },
        { lang: "ar", href: "https://x.test/ar" }] };
    const codes = checkHreflang([en, ar]).map((f) => f.code);
    expect(codes).toEqual(expect.arrayContaining(["hreflang-no-return",
      "hreflang-code", "hreflang-relative", "hreflang-duplicate"]));
  });
});

describe("JSON-LD", () => {
  const one = (o: unknown) => checkJsonLd([JSON.stringify(o)])[0]!;
  it("passes a complete block, in a graph too", () => {
    const b = one({ "@context": "https://schema.org", "@graph": [
      { "@type": "LocalBusiness", name: "A", address: "x" },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home" }] }] });
    expect(b.issues).toEqual([]);
    expect(b.types).toEqual(["LocalBusiness", "BreadcrumbList"]);
  });
  it("finds a missing property, a missing type and bad JSON", () => {
    expect(one({ "@context": "https://schema.org", "@type": "Product",
      name: "P" }).issues[0]!.text).toMatch(/none of/);
    expect(one({ "@context": "https://schema.org" }).issues[0]!.code)
      .toBe("jsonld-no-type");
    expect(one({ "@type": "Event", name: "E" }).issues.map((i) => i.text))
      .toEqual(expect.arrayContaining(["@context is not schema.org",
        "Event has no \"startDate\"", "Event has no \"location\""]));
    expect(checkJsonLd(["{"])[0]!.issues[0]!.code).toBe("jsonld-parse");
  });
});

describe("llms.txt", () => {
  it("reads the parts the proposal lists", () => {
    const l = parseLlms(`﻿# Cafe\n\n> Coffee.\n\nBase URL: https://x.test/\n
## Docs\n- [A](a.md): about\n- [B](https://y.test/b.md)\n`);
    expect(l).toMatchObject({ title: "Cafe", summary: "Coffee.",
      baseUrl: "https://x.test/", problems: [] });
    expect(l.sections[0]!.links[0]).toEqual({ name: "A",
      address: "a.md", notes: "about" });
  });
  it("names what is missing or malformed", () => {
    const l = parseLlms("Just words\n## S\n- not a link\n");
    expect(l.problems.join("|")).toMatch(/no H1/);
    expect(l.problems.join("|")).toMatch(/not \[name\]\(url\)/);
  });
});
