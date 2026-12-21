// Free proof for parity-seo-checks (S19, S20, S21): a made-up local
// bakery and shop site run through the search order's audit steps
// (siteAuditPort, the adapter the order uses). No network beyond
// 127.0.0.1, no model, no paid call, no real order (LEDGER 4wg).
// Run: cd packages/worker-service && npx tsx ../../lab/parity-seo-checks/run.ts
import { siteAuditPort } from "../../packages/worker-service/src/search-adapters";
import { seoSite } from "../../packages/site-audit/tests/seo-pages";

const say = (s = "") => console.log(s);
async function show(v: "good" | "bare"): Promise<void> {
  const site = await seoSite(v);
  const port = siteAuditPort({ gapMs: 0, allowLocal: true, maxChecks: 5,
    out: `/tmp/parity-seo-checks-${v}` });
  say(`== Site "${v}" (${site.url}) ==`);
  for (const step of ["audit-technical", "audit-onpage", "audit-local"]) {
    const fs = await port(step, site.url);
    const mine = fs.filter((f) => /^(cro|engine|store)-/.test(f.id));
    say(`-- step ${step}: ${fs.length} findings, ${mine.length} new --`);
    for (const f of mine) {
      say(`${f.id} [${f.level}, ${f.owner}] x${f.count}`);
      for (const e of f.evidence.slice(0, 3)) {
        say(`    ${e.url.replace(site.url, "/")} ${e.element ?? ""} `
          + `${e.value ?? ""}`);
      }
    }
  }
  await site.close();
  say();
}
say("parity-seo-checks proof, " + new Date().toISOString().slice(0, 10));
await show("bare");
await show("good");
