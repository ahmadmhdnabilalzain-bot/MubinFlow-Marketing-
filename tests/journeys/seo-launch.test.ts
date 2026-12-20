// The launch walk of the search service, SEO and GEO (LEDGER 4sy, 4rw,
// 4vi): one UAE client, English and Arabic, from sign-up to the renewal
// notice for month 2, on the production door (host-prod machines, the
// real store, a signed Stripe event, the real order watch and
// runOrderRules). Stood in: the seat's judge and the report's writer
// (4sm); the site audited is a small one on this machine. Nothing is
// published, nobody is contacted. GU_PROOF_FILE keeps the story.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createServer } from "node:http";
import { describe, expect, it } from "vitest";
import { marketingClientArabicShown } from "../../packages/contract/src";
import { runOrderRules } from "../../packages/site-deploy/src";
import {
  queuedMessages, recordSearchAct, runJobs,
} from "../../packages/worker-service/src";
import type { SearchOrder }
  from "../../packages/worker-service/src/search-order";
import {
  allOrderWatch, hostServices, machinesOf, orderStarter, searchWiring,
  type Ask,
} from "../../packages/host-prod/src";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import {
  fileSearchOrder, readSearchForm,
} from "../../packages/host-prod/src/search-form";
import { LANGS, Trail, appHasRoute, type Lang } from "./kit";
import { payAndStart, signUp, world } from "./world";

const APP = new URL("../../apps/web/src/app", import.meta.url).pathname;
const RULES = { seat: "performance-lead", escalateTo: "creative-director",
  maxReturns: 2 };
const REPORT = "Month report. تقرير الشهر.";
const loopback = (h: string) => h === "127.0.0.1";

/** A small public site on this machine, read with real HTTP. */
async function localSite() {
  const page = (t: string) => `<!doctype html><html><head>${t}</head>`
    + "<body><h1>Demo Bakery</h1><p>Fresh bread in Dubai.</p>"
    + '<a href="/about">About</a></body></html>';
  const server = createServer((req, res) => {
    if (req.url === "/robots.txt") {
      res.setHeader("content-type", "text/plain");
      return void res.end("User-agent: *\nDisallow:\n");
    }
    res.setHeader("content-type", "text/html");
    res.end(req.url === "/about" ? page("")
      : page("<title>Demo Bakery</title>"));
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  const port = (server.address() as { port: number }).port;
  return { url: `http://127.0.0.1:${port}/`, close: () => server.close() };
}

const walk = (lang: Lang) => async () => {
  const t = new Trail("seo-launch", lang, "SEO-AR");
  const story: string[] = [];
  const say = (s: string) => { story.push(`[${lang}] ${s}`); };
  const w = await world();
  const site = await localSite();
  const rec = pgRecords(w.db, w.h.time.iso);
  const asked: { role: string; task: string }[] = [];
  const ask: Ask = async (a) => {
    asked.push({ role: a.role, task: a.task });
    return a.role === "marketing-analyst" ? REPORT
      : JSON.stringify({ verdict: "approved", notes: ["grounded"] });
  };
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "seo-launch-"));
  const wiring = { env: {}, search: searchWiring({ ask, out,
    rules: RULES, maxPages: 4, gapMs: 0 }) };
  w.h.useStartOrder(orderStarter(w.h, await machinesOf(w.h, wiring,
    "journey")));
  const env = jobsEnv(w.h, wiring as never, "journey");
  // 1. sign-up by e-mail code, and the search service chosen
  const up = await signUp(w, "search-optimisation");
  if (!up.order) t.stop("sign-up", "SEO-01", `${up.refused?.code}: `
    + `${up.refused?.message}`);
  const { client, order } = up as Required<typeof up>;
  say(`sign-up by e-mail code ok; SEO and GEO chosen; order ${order.id}`);
  t.did("sign-up");
  // 2. the search form: site, sector, areas in the UAE, goals
  expect(appHasRoute(APP, "/start/seo")).toBe(true);
  const form = { site: site.url, sector: "food",
    areas: ["dubai", "sharjah"], goals: ["enquiries", "ai-answers"] };
  for (const [why, i] of [["a private address", form],
    ["no sector", { ...form, sector: "" }],
    ["an area outside the UAE", { ...form, areas: ["london"] }],
    ["no goal", { ...form, goals: [] }]] as const) {
    const r = await fileSearchOrder(rec, client, order.id,
      { ...i, site: why === "a private address" ? site.url : form.site },
      why === "a private address" ? undefined : loopback);
    expect(r.ok, why).toBe(false);
  }
  expect(await readSearchForm(rec, client, order.id)).toBeUndefined();
  const f1 = await fileSearchOrder(rec, client, order.id, form, loopback);
  const f2 = await fileSearchOrder(rec, client, order.id, form, loopback);
  expect(f1.ok).toBe(true);
  expect(f2).toMatchObject({ ok: false, code: "already-filed" });
  const kept = await rec.get<SearchOrder>("search-order",
    `${client}/${order.id}`);
  expect(kept?.done).toEqual(["brief", "readback"]);
  expect(kept?.brief).toEqual({ sector: "food",
    areas: ["dubai", "sharjah"], goals: ["enquiries", "ai-answers"] });
  say("form: site, sector food, areas dubai + sharjah, goals enquiries + "
    + "ai-answers; bad entries and a second filing refused; the order "
    + "holds the brief and waits for payment");
  t.did("form");
  // 3. Stripe checkout, the signed paid event, the production door
  const unit = await payAndStart(w, t, up as Required<typeof up>);
  say(`signed payment verified; start unit: ${unit.slice(0, 100)}`);
  const get = () => rec.get<SearchOrder>("search-order",
    `${client}/${order.id}`);
  let o = (await get())!;
  expect(o.paid).toBe(true);
  // 4. the site audit read, 5. the plan with the fixes
  expect(o.done).toEqual(expect.arrayContaining(["audit-technical",
    "audit-onpage", "audit-local", "audit-geo", "change-set",
    "approval", "preview"]));
  expect(o.findings.length).toBeGreaterThan(0);
  say(`audit read: ${o.findings.length} findings, ${o.set?.items.length} `
    + `changes in the plan; steps: ${o.done.join(" > ")}`);
  t.did("audit");
  for (const i of o.set!.items) {
    t.line(`fix.${i.id}`, i.fix);
    t.line(`title.${i.id}`, i.title);
  }
  say(`plan (${lang}): ${o.set!.items.map((i) => i.title[lang]).join("; ")}`);
  t.did("plan");
  // 6. the fixes are shown to the client for approval
  let mail = await queuedMessages(rec, client);
  const first = mail.filter((m) => m.kind === "preview");
  expect(first).toHaveLength(1);
  t.line("preview", first[0]!);
  expect(appHasRoute(APP, first[0]!.link!.split("?")[0]!)).toBe(true);
  expect(o.done).not.toContain("handover");
  say(`preview mailed (${lang}): "${first[0]![lang].slice(0, 100)}" `
    + `link ${first[0]!.link}`);
  t.did("shown");
  // 7. one revision round, the set made, judged and shown again
  expect(await recordSearchAct(env as never, client, order.id,
    w.h.time.iso(), { kind: "comment", text: "Change the title wording "
      + "on the home page" })).toEqual({ ok: true });
  await runJobs(env as never, client, w.h.time.iso());
  o = (await get())!;
  expect(o.revised).toBe(1);
  expect(o.done).toContain("preview");
  mail = await queuedMessages(rec, client);
  expect(mail.filter((m) => m.kind === "preview")).toHaveLength(2);
  say(`revision round used: ${o.revised}; second preview mailed`);
  t.did("revision");
  // 8. the client approves: hand-over and the month report
  expect(await recordSearchAct(env as never, client, order.id,
    w.h.time.iso(), { kind: "approve" })).toEqual({ ok: true });
  await runJobs(env as never, client, w.h.time.iso());
  o = (await get())!;
  expect(o.done).toEqual(expect.arrayContaining(["handover",
    "monthly-report"]));
  expect(o.approvedBy).toBe("client");
  expect(o.zip?.paths).toEqual(expect.arrayContaining(["guide.en.md",
    "guide.ar.md", "change-set.en.md", "change-set.ar.md"]));
  say(`approved by the client; pack of ${Object.keys(o.pack ?? {}).length}`
    + ` files, zip ${o.zip?.name}`);
  t.did("approved");
  // 9. the month report. The writer is told the brief; no rank or AI
  // answer check feeds it (BREAK SEO-L3)
  const rep = asked.find((a) => a.role === "marketing-analyst")!;
  expect(JSON.parse(rep.task).brief).toMatchObject({ sector: "food" });
  expect(o.log).toContain(REPORT);
  const checks = /rank|position|answer/i.test(Object.keys(
    JSON.parse(rep.task)).join(" "));
  say(`BREAK SEO-L3 month report: written from the brief and the steps; `
    + `rank and AI-answer checks in its facts: ${checks}`);
  t.did("report");
  mail = await queuedMessages(rec, client);
  for (const m of mail) t.line(m.key, m);
  say(`every one of ${mail.length} lines the client was sent reads in ${
    lang}`);
  // 10. the renewal notice for month 2
  const renew = () => hostServices(w.h).billing.renewal({ client,
    period: order.id.slice(client.length + 1), daysBefore: 7,
    ownerUserId: "owner-1" } as never) as Promise<{ ok: boolean;
    sent?: boolean; message?: string }>;
  const early = await renew();
  w.clock.set(Date.parse("2027-01-29T08:00:00Z"));
  const ren = await renew();
  say(`renewal notice for month 2: at the start ${JSON.stringify(early)}; `
    + `four days before the period ends ${JSON.stringify(ren)}`);
  expect(early.sent).toBe(false);
  expect(ren.sent).toBe(true);
  const watch = allOrderWatch(w.h, w.wiring)!;
  const rules = await runOrderRules({ store: w.h.ports.store,
    now: w.h.time.iso } as never, client, watch, rec as never);
  say(`order rules at the end: ${JSON.stringify(rules)}`);
  site.close();
  // BREAK SEO-L1: the search group has no Arabic gate record, so the
  // client's lines are served in English until it passes (4me). The walk
  // keeps that as a known break: it must hold exactly while the gate is
  // missing, and none may remain once it passes.
  const shown = marketingClientArabicShown("search");
  expect(t.notes.length > 0).toBe(lang === "ar" && !shown);
  if (t.notes.length) say(`BREAK SEO-L1 ${t.notes.length} client lines `
    + "are served in English: the group has no Arabic gate record");
  if (process.env["GU_PROOF_FILE"]) fs.appendFileSync(
    process.env["GU_PROOF_FILE"]!, `${story.join("\n")}\n`);
};

describe.each(LANGS)("seo launch journey (%s)", (lang: Lang) => {
  it("sign-up to the renewal notice", walk(lang), 240_000);
});
