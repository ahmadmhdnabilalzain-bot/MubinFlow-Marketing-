// A real search order reaches the built fixes (LEDGER 4vy, 5di, 4kg):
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
import { describe, expect, it, vi } from "vitest";
import arText from "../../org/client-arabic/ar.json";
import enText from "../../org/client-arabic/en.json";
import { marketingArabicRecordProblems, marketingArabicTextHash }
  from "../../packages/arabic-gate/src";
import { runJobs, recordSearchAct, queuedMessages }
  from "../../packages/worker-service/src";
import { searchViewOf } from "../../apps/web/src/server/search-doors-node";
import type { SearchOrder }
  from "../../packages/worker-service/src/search-order";
import { fixLog } from "../../packages/worker-service/src/search-fixes";
import {
  machinesOf, orderStarter, searchWiring, type Ask,
} from "../../packages/host-prod/src";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { fileSearchOrder } from "../../packages/host-prod/src/search-form";
import { memoryFixLog }
  from "../../packages/worker-service/src/search-fixes";
import { CLIENT as CLIENT_WP, rec as wpRec, rig }
  from "../../packages/connect-wordpress/tests/kit";
import { LANGS, type Lang } from "./kit";
import { payAndStart, signUp, world } from "./world";

// which groups' Arabic the gate approved: the walks say, never the file
const { gated } = vi.hoisted(() => ({ gated: [] as string[] }));
vi.mock("../../org/client-arabic/gated.json",
  () => ({ default: { gated } }));

/** This test's own records of the search group as it reads now, both
 * tiers, checked by the gate's own rule. The filed records are older
 * than the text and stay as they are. */
function approveForTest() {
  type G = Record<string, string | string[]>;
  const join = (v: string | string[]) => [v].flat().join("");
  const lines = Object.entries(arText.search as G).map(([k, v]) => ({
    id: `client.search.${k}`, ar: join(v),
    en: join((enText.search as G)[k]!) }));
  const textHash = marketingArabicTextHash(lines);
  const record = (f: string) => JSON.parse(fs.readFileSync(new URL(
    `../../org/client-arabic/records/${f}`, import.meta.url), "utf8"));
  const seat = record("client_search.json");
  const tools = record("client_search.tools.json");
  Object.assign(seat, { lines, textHash });
  seat.rounds.at(-1).textHash = textHash;
  Object.assign(tools, { lines, textHash, findings: [],
    tools: tools.tools.map((t: object) => ({ ...t, findings: 0 })) });
  expect(marketingArabicRecordProblems(seat, lines)).toEqual([]);
  expect(marketingArabicRecordProblems(tools, lines)).toEqual([]);
  gated.push("search");
}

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

const walk = (lang: Lang, approved: boolean) => async () => {
  const real = JSON.parse(fs.readFileSync(new URL(
    "../../org/client-arabic/gated.json", import.meta.url), "utf8"));
  gated.splice(0, gated.length, ...real.gated);
  if (approved) approveForTest();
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
  const wp = await rig();
  wp.fake.db.set("page:1", wpRec(1, { link: `${site.url}about`,
    title: { raw: "About us" } }));
  wp.fake.db.set("page:2", wpRec(2, { link: site.url,
    title: { raw: "Demo Bakery" },
    meta: { _yoast_wpseo_metadesc: "Bakery" } }));
  wp.fake.db.delete("post:7"); wp.fake.db.delete("media:5");
  // the client's own connected WordPress, whatever the client's id is
  const asClient = new Proxy(wp.wp as never as Record<string, unknown>, {
    get: (t, k) => (_c: string, ...a: unknown[]) =>
      (t[k as string] as (...x: unknown[]) => unknown)(CLIENT_WP, ...a) });
  const fixLogKept = memoryFixLog();
  const wiring = { env: {}, search: searchWiring({ ask, out,
    rules: RULES, maxPages: 4, gapMs: 0, allowLocal: true,
    now: () => "2026-12-21T08:00:00.000Z",
    wordpress: async () => ({ wp: asClient as never,
      log: fixLogKept }) }) };
  w.h.useStartOrder(orderStarter(w.h, await machinesOf(w.h, wiring,
    "journey")));
  const env = jobsEnv(w.h, wiring as never, "journey");
  const up = await signUp(w, "search-optimisation");
  if (!up.order) throw new Error(`${up.refused?.code}`);
  const { client, order } = up as Required<typeof up>;
  say(`order ${order.id} for client ${client}; sign-up by e-mail code`);
  const form = { site: site.url, sector: "food", areas: ["dubai"],
    goals: ["enquiries"], languages: ["en", "ar"] };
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
  const posts = () => wp.fake.log.filter((l) => l.method === "POST").length;
  expect(o.fix?.status).toBe("offered");
  const seen = await searchViewOf(rec as never, client, order.id, lang);
  if (!seen.found || !seen.fix) throw new Error("no fix shown");
  const lines = seen.fix.changes.map((c) => `${c.title} [${c.field}] ${
    JSON.stringify(c.before)} -> ${JSON.stringify(c.after)}`);
  say(`shown to the client (${lang}): ${lines.join(" | ")}`);
  say(`left for the developer: ${seen.fix.left}; writes before the yes: `
    + `${posts()}`);
  expect(posts()).toBe(0);
  await runJobs(env as never, client, w.h.time.iso());
  expect(posts()).toBe(0);                  // asking again writes nothing
  const offered = (await queuedMessages(rec as never, client))
    .find((m) => m.key.endsWith("/fix-offer"));
  expect(offered?.link).toBeTruthy();
  say(`offer sent: ${offered![lang]}`);
  const act = (answer: "yes" | "no" | "rollback") => recordSearchAct(
    env as never, client, order.id, w.h.time.iso(),
    { kind: "fix", answer, by: "Client owner" });
  expect(await act("rollback")).toMatchObject({ ok: false });
  expect(await act("yes")).toEqual({ ok: true });
  expect(posts()).toBe(0);                  // the yes alone writes nothing
  await runJobs(env as never, client, w.h.time.iso());
  const pg = (n: number) => wp.fake.db.get(`page:${n}`)!;
  say(`files changed on the site: page:1 (${site.url}about) title `
    + `"${pg(1).title.raw}", description "${
      pg(1).meta._yoast_wpseo_metadesc}"; page:2 (${site.url}) `
    + `description "${pg(2).meta._yoast_wpseo_metadesc}"`);
  expect(posts()).toBeGreaterThan(0);
  expect(pg(1).title.raw).toMatch(/^Demo Bakery \| /);
  expect((await get())!.fix?.status).toBe("applied");
  expect(await act("yes")).toMatchObject({ ok: false });
  expect(await act("rollback")).toEqual({ ok: true });
  await runJobs(env as never, client, w.h.time.iso());
  expect((await get())!.fix?.status).toBe("rolled-back");
  expect(pg(1).title.raw).toBe("About us");
  say(`rolled back: page:1 title "${pg(1).title.raw}"`);
  const kept = (await get())!.fix!.fix!;
  for (const l of await fixLog(await ((await ((wiring.search.ports as
    { fixes: (c: string) => Promise<{ ports: never }> }).fixes(client)))!)
    .ports, client, kept)) {
    say(`log ${l.event}${l.change ? ` ${l.change}` : ""} ${l.detail}`);
  }
  site.close();
  const first = lines[0]!;
  // Arabic only where the gate approved it; else English, never Arabic
  if (lang === "ar" && gated.includes("search")) {
    expect(first).toMatch(/^[\u0600-\u06FF]/);
  } else expect(first).toMatch(/^[A-Za-z]/);
  if (process.env["REACH_PROOF_FILE"]) fs.appendFileSync(
    process.env["REACH_PROOF_FILE"]!, `${story.join("\n")}\n`);
};

describe.each(LANGS)("seo order reaches the fixes (%s)", (lang: Lang) => {
  it("from sign-up to a fix applied and rolled back", walk(lang, false),
    240_000);
});

describe("seo order with the search Arabic approved", () => {
  it("shows the client the fixes in Arabic", walk("ar", true), 240_000);
});
