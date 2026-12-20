// WU-6 live run: a fixture site through the real delivery step
// (deliverSiteZip -> marketingDeliverZip) with the real tools (site-check
// in Chromium, site-audit, ai-visibility, schema-ld). USD 0: nothing is
// sent anywhere; the site is served on this machine. Prints the zip and
// the head of each report. Run: npx tsx scripts/w-k-zip-reports-run.ts
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { deliverSiteZip } from "../src/server/zip-deliver";
import { world, ready, readZip, C } from
  "../../../packages/marketing/tests/marketing/zip-kit";

process.env.MARKETING_ZIPS_DIR = mkdtempSync(path.join(tmpdir(), "zips-"));
const enc = (s: string) => new TextEncoder().encode(s);
const LD = JSON.stringify({ "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop", name: "Rimal Cafe",
  url: "https://rimal.example/", telephone: "+971 4 000 0000",
  address: { "@type": "PostalAddress", addressLocality: "Dubai",
    addressCountry: "AE" } });
const HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rimal Cafe: coffee in Jumeirah, Dubai</title>
<meta name="description" content="Rimal Cafe serves coffee and dates
in Jumeirah, Dubai, every day from 7am.">
<link rel="stylesheet" href="assets/app.css">
<script type="application/ld+json">${LD}</script></head>
<body><header><a href="/"><img src="assets/logo.svg" alt="Rimal Cafe"
 width="48" height="48"></a></header>
<main><h1>Coffee and dates in Jumeirah</h1>
<p>Open every day from 7am to 11pm. Order a table or walk in.</p>
<a class="cta" href="#visit">Book a table</a>
<section id="visit"><h2>Visit us</h2><p>Jumeirah Beach Road, Dubai.</p>
</section></main></body></html>`;
const CSS = `body{margin:0;font:18px/1.6 system-ui;background:#f6f1e9;
color:#2b2118}main{max-width:40rem;margin:0 auto;padding:2rem 1rem}
.cta{display:inline-block;padding:.9rem 1.4rem;background:#8a4b1f;
color:#fff;border-radius:.5rem;min-height:44px}`;
const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" width="48"
height="48" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"
fill="none" stroke="#8a4b1f" stroke-width="1.25"/></svg>`;
const files = [{ path: "index.html", bytes: enc(HTML) },
  { path: "assets/app.css", bytes: enc(CSS) },
  { path: "assets/logo.svg", bytes: enc(LOGO) },
  { path: "robots.txt", bytes: enc("User-agent: *\nAllow: /\n") }];

const w = await world(17);
await ready(w);
await w.store.create(C, "job-hosting", { client: C, jobNumber: w.job,
  host: "none-yet", registrar: "not yet chosen", dnsHolder: "unknown",
  at: w.now(), by: { kind: "client", id: "u-1" } });
const k = { ports: { store: w.store } } as never;
const t0 = Date.now();
const d = await deliverSiteZip(k, { client: C, job: w.job, version: 1,
  name: "Rimal Cafe", files,
  licences: [{ path: "assets/logo.svg", holder: "Rimal Cafe (the client)",
    licence: "Drawn for this client; commercial use on its own site" }] });
if (!d.ok) { console.log(`REFUSED ${d.code}: ${d.message}`); process.exit(1); }
console.log(`delivered ${d.delivery.name} in ${Date.now() - t0} ms, `
  + `${d.delivery.bytes} bytes, sha256 ${d.delivery.sha256.slice(0, 16)}`);
console.log("files:", d.delivery.files.map((f) => f.path)
  .filter((p) => !p.startsWith("guide/")).join(", "));
const stored = path.join(process.env.MARKETING_ZIPS_DIR!, d.delivery.stored
  .replace(/^zips\//, ""));
const zip = readZip(readFileSync(stored));
console.log(execFileSync("unzip", ["-tq", stored]).toString().trim());
for (const p of ["reports/LICENCE.txt", "reports/scan-report.md",
  "reports/audit-ai-visibility-schema.md"]) {
  const t = zip.get(p) ?? "(MISSING)";
  console.log(`\n=== ${p} (${t.length} chars) ===`);
  console.log(t.split("\n").slice(0, 28).join("\n"));
}
