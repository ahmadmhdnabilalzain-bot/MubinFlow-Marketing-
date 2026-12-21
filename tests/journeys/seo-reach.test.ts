// A real search order reaches the built fixes (LEDGER 4vy, 4rw, 4kg):
// sign-up, the search form (the signed brief), the signed payment, the
// audit of a small site on this machine, the client's approval and the
// hand-over, on the production door. Then the delivered change set goes
// to the fix door of host-prod: the client's own WordPress connector
// (real code, a local WordPress that keeps pages in memory) shows the
// diff in the client's language, writes nothing before their yes, applies
// it after, and rolls it back. Stood in: the seat's judge and the
// copywriter's words (4sm); the site audited and the WordPress are on
// this machine. REACH_PROOF_FILE keeps the story.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createServer } from "node:http";
import { describe, expect, it } from "vitest";
import { runJobs, recordSearchAct }
  from "../../packages/worker-service/src";
import type { SearchOrder }
  from "../../packages/worker-service/src/search-order";
import {
  applyFix, approveFix, fixLog, rollbackFix,
} from "../../packages/worker-service/src/search-fixes";
import {
  fixDoor, machinesOf, orderStarter, proposeForOrder, searchWiring,
  shownLines, type Ask,
} from "../../packages/host-prod/src";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { fileSearchOrder } from "../../packages/host-prod/src/search-form";
import { memoryFixLog } from "../../packages/worker-service/src/search-fixes";
import { rec as wpRec, rig } from "../../packages/connect-wordpress/tests/kit";
import { LANGS, type Lang } from "./kit";
import { payAndStart, signUp, world } from "./world";

const RULES = { seat: "performance-lead", escalateTo: "creative-director",
  maxReturns: 2 };
const loopback = (h: string) => h === "127.0.0.1";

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
  const story: string[] = [];
  const say = (s: string) => { story.push(`[${lang}] ${s}`); };
  const w = await world();
  const site = await localSite();
  const rec = pgRecords(w.db, w.h.time.iso);
  const ask: Ask = async (a) => {
    if (a.role === "copywriter") {
      const t = JSON.parse(a.task) as { now: string; page: string };
      return a.system.includes("meta description")
        ? `Fresh sourdough and Arabic bread baked daily in Dubai (${
          new URL(t.page).pathname}).`.slice(0, 160)
        : `Demo Bakery | ${t.now}`;
    }
    return a.role === "marketing-analyst" ? "Month report."
      : JSON.stringify({ verdict: "approved", notes: ["grounded"] });
  };
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "seo-reach-"));
  const wiring = { env: {}, search: searchWiring({ ask, out,
    rules: RULES, maxPages: 4, gapMs: 0, allowLocal: true }) };
  w.h.useStartOrder(orderStarter(w.h, await machinesOf(w.h, wiring,
    "journey")));
  const env = jobsEnv(w.h, wiring as never, "journey");
  const up = await signUp(w, "search-optimisation");
  if (!up.order) throw new Error(`${up.refused?.code}`);
  const { client, order } = up as Required<typeof up>;
  say(`order ${order.id} for client ${client}; sign-up by e-mail code`);
  const form = { site: site.url, sector: "food", areas: ["dubai"],
    goals: ["enquiries"] };
  const f = await fileSearchOrder(rec, client, order.id, form, loopback);
  expect(f.ok).toBe(true);
  say("the brief filed: sector food, area dubai, goal enquiries");
  await payAndStart(w, { did: () => undefined } as never,
    up as Required<typeof up>);
  const get = () => rec.get<SearchOrder>("search-order",
    `${client}/${order.id}`);
  expect((await recordSearchAct(env as never, client, order.id,
    w.h.time.iso(), { kind: "approve" }))).toEqual({ ok: true });
  await runJobs(env as never, client, w.h.time.iso());
  const o = (await get())!;
  expect(o.done).toContain("handover");
  say(`steps: ${o.done.join(" > ")}; approved by ${o.approvedBy}`);
  say(`set: ${o.set!.items.map((i) => i.id).join(", ")}`);
  const wp = await rig();
  wp.fake.db.set("page:1", wpRec(1, { link: `${site.url}about`,
    title: { raw: "About us" } }));
  wp.fake.db.set("page:2", wpRec(2, { link: site.url,
    title: { raw: "Demo Bakery" },
    meta: { _yoast_wpseo_metadesc: "Bakery" } }));
  wp.fake.db.delete("post:7"); wp.fake.db.delete("media:5");
  const fp = fixDoor({ wp: wp.wp as never, log: memoryFixLog(),
    now: () => "2026-12-21T08:00:00.000Z", id: () => "fix-1" });
  const posts = () => wp.fake.log.filter((l) => l.method === "POST").length;
  const p = await proposeForOrder({ fix: fp, read: wp.wp as never, ask,
    order: { ...o, client: "demo-bakery" } });
  if (!p.ok) throw new Error(`${p.code}: ${p.message}`);
  const lines = shownLines(p.shown, lang);
  say(`shown to the client (${lang}):\n  ${lines.join("\n  ")}`);
  say(`left for the developer (page not in WordPress): ${
    p.left.length}; writes before the yes: ${posts()}`);
  const bad = await applyFix(fp, "demo-bakery", p.fix);
  expect(bad).toMatchObject({ ok: false, code: "not-approved" });
  const yes = await approveFix(fp, "demo-bakery", p.fix, "Client owner");
  if (!yes.ok) throw new Error(yes.message);
  const done = await applyFix(fp, "demo-bakery", yes.fix);
  expect(done).toMatchObject({ ok: true, done: true });
  const pg = (n: number) => wp.fake.db.get(`page:${n}`)!;
  say(`files changed on the site: page:1 (${site.url}about) title `
    + `"${pg(1).title.raw}", description "${
      pg(1).meta._yoast_wpseo_metadesc}"; page:2 (${site.url}) `
    + `description "${pg(2).meta._yoast_wpseo_metadesc}"`);
  expect(pg(1).title.raw).toMatch(/^Demo Bakery \| /);
  const back = await rollbackFix(fp, "demo-bakery", yes.fix);
  expect(back).toMatchObject({ ok: true, done: true });
  say(`rolled back: page:1 title "${pg(1).title.raw}"`);
  for (const l of await fixLog(fp, "demo-bakery", yes.fix)) {
    say(`log ${l.event}${l.change ? ` ${l.change}` : ""} ${l.detail}`);
  }
  site.close();
  const first = lines[0]!;
  if (lang === "ar") expect(first).toMatch(/^[\u0600-\u06FF]/);
  else expect(first).toMatch(/^[A-Za-z]/);
  if (process.env["REACH_PROOF_FILE"]) fs.appendFileSync(
    process.env["REACH_PROOF_FILE"]!, `${story.join("\n")}\n`);
};

describe.each(LANGS)("seo order reaches the fixes (%s)", (lang: Lang) => {
  it("from sign-up to a fix applied and rolled back", walk(lang),
    240_000);
});
