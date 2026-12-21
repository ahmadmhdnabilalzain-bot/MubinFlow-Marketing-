// Free proof of parity-geo-files: a made-up bakery site through the
// search order on fakes (no network, no model, no real order).
// Run: cd packages/worker-service && npx tsx \
//   ../../docs/verification/parity-geo-files.proof.ts
import { readFileSync } from "node:fs";
import { readiness } from "../../packages/ai-visibility/src";
const W = "../../packages/worker-service/src";
const { clientApprove } = await import(`${W}/search-client`);
const { clientStep, newOrder, tick } = await import(`${W}/search-order`);
const { searchRules } = await import(`${W}/search-adapters`);

const rules = searchRules(JSON.parse(readFileSync(
  "../../org/approvals.json", "utf8")));
const SITE = "https://sunrise-bakery.example/";
const pg = (t: string, d: string, lang: string) => `<!doctype html>`
  + `<html lang="${lang}"><head><title>${t}</title><meta name="description"`
  + ` content="${d}"></head><body><h1>${t}</h1><p>${d}</p></body></html>`;
const pages = [
  { url: SITE, html: pg("Sunrise Bakery", "Fresh bread and cakes baked "
    + "every morning in Dubai.", "en") },
  { url: `${SITE}cakes`, html: pg("Celebration cakes", "Cakes made to "
    + "order for birthdays.", "en") },
  { url: `${SITE}ar/`, html: pg("مخبز الشروق", "خبز وكيك طازج كل صباح في "
    + "دبي", "ar") }];
const found = readiness({ robots: { status: 200, text: "User-agent: *\n"
  + "Disallow:\n" }, pages });
const ev = [{ url: SITE }];
const o = newOrder("PROOF-1", "demo", SITE, false, { sector: "food",
  areas: ["dubai", "sharjah"], goals: [] });
const steps = [["brief"], ["readback", "yes"], ["payment", "evt"]];
for (const [s, p] of steps) clientStep(o, s!, p);
const ports = {
  audit: async (s: string) => s === "audit-onpage" ? [{ id: "title-missing",
    level: "high" as const, owner: "seo-specialist", count: 1,
    evidence: ev }] : [],
  geoRead: async () => ({ site: SITE, pages, findings: found }),
  approve: async (_s: unknown, seat: string) => ({ seat,
    verdict: "approved" as const, at: "", notes: [] as string[] }),
  store: async () => undefined };
await tick(o, ports, "2026-12-21", rules);
clientApprove(o);
await tick(o, ports, "2026-12-21", rules);
console.log("done steps:", o.done.join(", "));
const geo = Object.keys(o.pack ?? {}).filter((x) => x.startsWith("geo/"));
for (const n of geo) {
  console.log(`\n===== ${n} =====`);
  console.log(o.pack![n]!.replace(/^\ufeff/, ""));
}
