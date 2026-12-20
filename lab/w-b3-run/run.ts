// Live run of the search order on one public UAE site (LEDGER 4kg):
// the real read-only audit (GET and HEAD, robots obeyed, one request a
// second), the real AI-readiness reading of its pages, the real order
// machine, change set, approval gate and hand-over pack. No model call
// and no paid call is made; the payment event is simulated (no Stripe
// test key in this session) and the approving seat's verdict is the
// rule's own (a stand-in for the seat's run, which is held with the
// judging, 4sm). Nothing is sent to the site's owner.
// Run: cd packages/worker-service && npx tsx ../../lab/w-b3-run/run.ts
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { audit } from "../../packages/site-audit/src/audit";
import { readiness, levelOfGeo } from "./geo";
import {
  clientStep, newOrder, tick, type SearchPorts,
} from "../../packages/worker-service/src/search-order";
import { sectionOf } from "../../packages/site-audit/src/sections";
import type { FindingIn } from "../../packages/worker-service/src/search-set";

const SITE = process.argv[2] ?? "";
if (SITE === "") throw new Error("give the public site address");
const out = mkdtempSync(path.join(tmpdir(), "w-b3-"));
const say = (s = "") => console.log(s);
const UA = "MubinFlowReader";

async function get(url: string) {
  const r = await fetch(url, { headers: { "user-agent": UA },
    redirect: "follow" });
  return { status: r.status, text: await r.text() };
}

say(`# Search order, live run on ${SITE}`);
say(`read only; a public site; no contact with its owner; no paid call`);
say(`\n## 1. client steps (brief, read-back, payment)`);
const order = newOrder("S-LIVE-1", "client-live", SITE, true);
say(`brief: ${clientStep(order, "brief").ok}`);
say(`readback (client typed confirm): ${clientStep(order, "readback",
  "typed: yes").ok}`);
say(`payment before the event is refused: ${!clientStep(order, "payment")
  .ok}`);
say(`payment from the (simulated) payment event: ${clientStep(order,
  "payment", "evt-simulated").ok}`);

let audited: Awaited<ReturnType<typeof audit>> | null = null;
const ports: SearchPorts = {
  audit: async (step, site) => {
    if (step === "audit-technical") {
      audited = await audit({ url: site, out: path.join(out, "audit"),
        maxPages: 8, browser: false, gapMs: 1000 });
      return audited.findings.filter((f) => sectionOf(f.id)
        === "technical");
    }
    if (!audited) throw new Error("the audit has not read the site");
    if (step === "audit-onpage" || step === "audit-local") {
      const sec = step === "audit-onpage" ? "onpage" : "local";
      return audited.findings.filter((f) => sectionOf(f.id) === sec);
    }
    const base = new URL(site);
    const robots = await get(new URL("/robots.txt", base).href);
    const urls = audited.pages.filter((p) => p.status === 200)
      .slice(0, 5).map((p) => p.url);
    const pages = await Promise.all(urls.map(async (u) => ({ url: u,
      html: (await get(u)).text })));
    const found = readiness({ robots: { status: robots.status,
      text: robots.status === 200 ? robots.text : null }, pages });
    const merged = new Map<string, FindingIn>();
    for (const f of found) {
      const had = merged.get(f.id);
      const ev = { url: f.page ?? new URL("/robots.txt", base).href };
      merged.set(f.id, had ? { ...had, count: had.count + 1,
        evidence: [...had.evidence, ev] } : { id: f.id, level:
        levelOfGeo(f.level), owner: "seo-specialist", count: 1,
      evidence: [ev] });
    }
    return [...merged.values()];
  },
  approve: async (set, seat) => ({ seat, verdict: "approved", at: "",
    notes: [`${set.items.length} changes read by the rule's stand-in`] }),
  store: async (_o, files) => {
    const d = path.join(out, "pack");
    mkdirSync(d, { recursive: true });
    for (const [n, t] of Object.entries(files)) {
      writeFileSync(path.join(d, n), t);
    }
  },
  report: async () => "monthly report: held with the judging (4sm)",
};
const rules = { seat: "performance-lead", escalateTo: "managing-director",
  maxReturns: 2 };

say(`\n## 2. the order runs by itself after payment`);
const r = await tick(order, ports, new Date().toISOString().slice(0, 10),
  rules);
say(`ran: ${r.ran.join(" > ")}`);
say(`waiting for: ${r.waitingFor ?? "nobody"}; stuck: ${order.stuck
  ?? "no"}`);
say(`log: ${order.log.join(" | ") || "(clean)"}`);
if (audited) {
  const a = audited as Awaited<ReturnType<typeof audit>>;
  say(`\n## 3. the audit read ${a.pages.length} pages with ${a.requests} `
    + `requests; ${a.findings.length} audit findings`);
}
say(`\n## 4. the change set (${order.set?.items.length ?? 0} changes)`);
const bySec: Record<string, number> = {};
for (const i of order.set?.items ?? []) {
  bySec[i.section] = (bySec[i.section] ?? 0) + 1;
}
say(JSON.stringify(bySec));
for (const i of (order.set?.items ?? []).slice(0, 8)) {
  say(`- [${i.section}/${i.level}] ${i.title.en} (x${i.count})`);
  say(`  AR (store, shown once gated): ${i.title.ar}`);
}
say(`approval: ${order.set?.approval?.seat} ${order.set?.approval
  ?.verdict}`);
say(`\n## 5. the hand-over pack`);
say(Object.keys(order.pack ?? {}).join(", "));
say(`arabicShown (gate): ${order.set?.arabicShown}`);
say(`\nsteps done: ${order.done.join(", ")}`);
say(`artefacts kept in ${out}`);
