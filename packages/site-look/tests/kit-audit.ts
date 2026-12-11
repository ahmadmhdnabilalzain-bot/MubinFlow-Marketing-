// A small site for the audit, served from the test itself: pages that
// link to each other, one link added by script, a redirect, a missing
// page, a noindex page, an Arabic page that does not link back, JSON-LD
// good and bad, a robots file with rules for AI crawlers, a sitemap
// index with language links, and an llms.txt.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

const page = (title: string, body: string, head = "", lang = "en") =>
  `<!doctype html><html lang="${lang}"><head><title>${title}</title>
${head}</head><body><h1>${title}</h1>${body}</body></html>`;

const CAFE = `<script type="application/ld+json">{"@context":
"https://schema.org","@type":"CafeOrCoffeeShop","name":"Sand Cafe"}
</script>`;
const GOOD = `<script type="application/ld+json">{"@context":
"https://schema.org","@type":"LocalBusiness","name":"Sand Cafe",
"address":{"@type":"PostalAddress","addressCountry":"AE"}}</script>`;
const BAD = `<script type="application/ld+json">{"@type": </script>`;

const PAGES: Record<string, string> = {
  "/": page("Sand Cafe", `<a href="/about">About</a>
<a href="/old">Old</a><a href="/ar">Arabic</a><a href="/noindex">N</a>
<a href="/broken">B</a><a href="/out">Out</a>
<a href="http://elsewhere.test/">Away</a>
<div id="late"></div><script>setTimeout(function(){
document.getElementById("late").innerHTML='<a href="/late">Late</a>'},50)
</script>`, `<link rel="canonical" href="__BASE__/">
<link rel="alternate" hreflang="en" href="__BASE__/">
<link rel="alternate" hreflang="ar" href="__BASE__/ar">${CAFE}${BAD}`),
  "/about": page("Sand Cafe", "<p>About us</p>",
    `<link rel="canonical" href="__BASE__/about">${GOOD}`),
  "/ar": page("مقهى الرمال", "<p>مرحبا</p>",
    `<link rel="canonical" href="__BASE__/ar">
<link rel="alternate" hreflang="ar" href="/ar">`, "ar"),
  "/noindex": page("Hidden", "<p>x</p>",
    `<meta name="robots" content="noindex"><link rel="canonical"
href="__BASE__/noindex">`),
  "/late": page("Late page", "<p>found by script</p>",
    `<link rel="canonical" href="__BASE__/late">`),
  "/private-area": page("Private", "<p>no</p>"),
  "/gpt-only": page("Not for GPT", "<p>x</p>"),
};

const ROBOTS = `# the site
User-agent: *
Disallow: /private-area
Allow: /private-area/open

User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /gpt-only
Sitemap: __BASE__/sitemap.xml
`;
const INDEX = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<sitemap><loc>__BASE__/sitemap-pages.xml</loc></sitemap></sitemapindex>`;
const URLSET = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
 xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>__BASE__/</loc><lastmod>2026-12-01</lastmod>
<xhtml:link rel="alternate" hreflang="en" href="__BASE__/"/>
<xhtml:link rel="alternate" hreflang="ar" href="__BASE__/ar"/></url>
<url><loc>__BASE__/about</loc><lastmod>not-a-date</lastmod></url>
<url><loc>__BASE__/old</loc></url><url><loc>__BASE__/noindex</loc></url>
<url><loc>__BASE__/broken</loc></url></urlset>`;
const LLMS = `# Sand Cafe

> Coffee by the sea, open daily.

## Pages

- [About](/about): who we are
- [Menu](/menu)
`;

export type AuditSite = { url: string; host: string; paths: string[];
  close(): Promise<void> };

export async function serveAudit(): Promise<AuditSite> {
  const paths: string[] = [];
  const server = createServer((req, res) => {
    const base = `http://${req.headers.host}`;
    const u = (req.url ?? "/").split("?")[0]!;
    paths.push(u);
    const send = (t: string, body: string, status = 200) => {
      res.writeHead(status, { "content-type": t });
      res.end(body.replace(/__BASE__/g, base));
    };
    if (u === "/robots.txt") return send("text/plain", ROBOTS);
    if (u === "/sitemap.xml") return send("application/xml", INDEX);
    if (u === "/sitemap-pages.xml") return send("application/xml", URLSET);
    if (u === "/llms.txt") return send("text/plain", LLMS);
    if (u === "/old") { res.writeHead(301, { location: "/about" });
      return res.end(); }
    if (u === "/out") { res.writeHead(302,
      { location: "http://elsewhere.test/" }); return res.end(); }
    const body = PAGES[u];
    if (body !== undefined) return send("text/html; charset=utf-8", body);
    send("text/html", "<h1>Not found</h1>", 404);
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as AddressInfo).port;
  return { url: `http://127.0.0.1:${port}`, host: "127.0.0.1", paths,
    close: () => new Promise((ok) => { server.closeAllConnections();
      server.close(() => ok()); }) };
}
