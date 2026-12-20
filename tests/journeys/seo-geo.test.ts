// The SEO, GEO and related services journey (LEDGER 4sy, 4rw, 4re,
// 4rr, 4rz). Part one walks the real sign-up and stops at the first
// step the code cannot take. Part two runs the order machine after
// it: payment on a signed Stripe event through the real verify, the
// audits as recorded findings, the senior seat's approval, and the
// hand-over pack with its guides in both languages.
import { mkdtempSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  clientStep, newOrder, tick, type SearchPorts,
} from "../../packages/worker-service/src/search-order";
import type { Approval, FindingIn }
  from "../../packages/worker-service/src/search-set";
import {
  machinesOf, orderStarter, searchWiring, type Ask,
} from "../../packages/host-prod/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { marketingChatKey } from "../../packages/contract/src";
import { chatAct, noChatReviewer }
  from "../../apps/web/src/server/chat-run";
import { startSearchFromChat }
  from "../../apps/web/src/server/search-start";
import { stripePay } from "../../packages/pay-stripe/src";
import { LANGS, signedPaid, Trail, type Lang } from "./kit";
import { payAndStart, signUp, world } from "./world";

const approvals = JSON.parse(readFileSync(new URL(
  "../../org/approvals.json", import.meta.url), "utf8"));
const matter = approvals.matters.performance;
const rules = { seat: matter.seat as string, escalateTo:
  approvals.escalation[matter.seat] as string,
maxReturns: approvals.maxReturns as number };
const ev = [{ url: "https://client.example/" }];
const F: Record<string, FindingIn[]> = {
  "audit-technical": [{ id: "redirect-chain", level: "medium",
    owner: "seo-specialist", count: 3, evidence: ev }],
  "audit-onpage": [{ id: "title-missing", level: "high",
    owner: "seo-specialist", count: 2, evidence: ev }],
  "audit-local": [{ id: "hreflang-missing", level: "medium",
    owner: "seo-specialist", count: 1, evidence: ev }],
  "audit-geo": [{ id: "ai-no-jsonld", level: "medium",
    owner: "seo-specialist", count: 1, evidence: [] }],
};
const portsOf = (): SearchPorts => ({
  audit: async (step) => F[step] ?? [],
  approve: async (_s, seat): Promise<Approval> => ({ seat,
    verdict: "approved", at: "", notes: [] }),
  store: async () => undefined,
  report: async () => "report made" });

/** A small public site on this machine: the audits read it with real
 * HTTP, robots obeyed. The only stand-in of the journey besides the
 * payment provider's HTTP is the seat's model call (an outside service);
 * the live run (seo-geo-live) makes the real call. */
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

describe.each(LANGS)("seo-geo journey (%s)", (lang: Lang) => {
  it("runs from sign-up to the hand-over pack", async () => {
    const t = new Trail("seo-geo", lang, "SEO-AR");
    const w = await world();
    const site = await localSite();
    const up = await signUp(w, "search-optimisation");
    if (!up.order) {
      t.stop("sign-up", "SEO-01", `the order cannot be started: `
        + `${up.refused?.code} "${up.refused?.message}"`);
    }
    t.did("sign-up");
    const { client, order } = up as Required<typeof up>;
    // the service chat is handed over (the client gave its site): the
    // chat files the order with its brief and read-back
    const chatPorts = w.h.ports as never;
    await chatAct(chatPorts, { agent: async () => ({ say: "Thank you." }),
      reviewer: noChatReviewer }, { kind: "start", client, order: order.id,
      service: "search-optimisation" });
    const got = await w.h.ports.store.get(client, "intake-chat",
      marketingChatKey(client, "search-optimisation"));
    if (!got.ok) throw new Error("no chat");
    const at = w.h.time.iso();
    const signed = await w.h.ports.store.replace(client, "intake-chat",
      { ...got.record, status: "handed-over", floor: { ...got.record.floor,
        site: { value: site.url, at } } }, got.version);
    expect(signed.ok).toBe(true);
    const records = pgRecords(w.db, w.h.time.iso);
    const started = await startSearchFromChat(chatPorts, records, client);
    expect(started).toMatchObject({ started: true });
    t.did("chat-handed-over");
    const ask: Ask = async () => JSON.stringify({ verdict: "approved",
      notes: ["every change is grounded in the audit"] });
    const out = mkdtempSync(path.join(tmpdir(), "seo-"));
    const wiring = { env: {}, search: searchWiring({ ask, out, rules,
      maxPages: 4, gapMs: 0 }) };
    w.h.useStartOrder(orderStarter(w.h, await machinesOf(w.h, wiring,
      "journey")));
    const unit = await payAndStart(w, t, up as Required<typeof up>);
    if (unit.includes("no order machine")) {
      t.stop("making", "SEO-07", `the paid unit ended with no machine: ${
        unit.slice(0, 160)}`);
    }
    const rec = await records.get<{ done: string[]; paid: boolean }>(
      "search-order", `${client}/${order.id}`);
    expect(rec?.paid).toBe(true);
    expect(rec?.done).toEqual(expect.arrayContaining(["payment",
      "audit-technical", "audit-onpage", "audit-local", "audit-geo",
      "change-set", "approval", "handover"]));
    t.did("making");
    site.close();
    t.end();
  });
});

describe.each(LANGS)("seo-geo after sign-up (%s)", (lang: Lang) => {
  it("pays on a signed event, audits, approves by the senior seat and "
    + "hands over a pack with guides", async () => {
    const pay = stripePay({ key: async () => "sk_test",
      webhookSecret: async () => "whsec_t",
      http: async () => ({ status: 404, body: "{}" }) });
    const now = Date.parse("2026-12-21T08:00:00Z");
    const e = signedPaid({ session: "cs_s", client: "c1", order: "S-1",
      amount: 150000, secret: "whsec_t", nowMs: now, id: "q1" });
    expect((await pay.verify(e.body, "t=1,v1=00", now)).ok).toBe(false);
    const v = await pay.verify(e.body, e.header, now);
    expect(v.ok).toBe(true);
    const o = newOrder("S-1", "c1", "https://client.example/", true);
    expect(clientStep(o, "brief").ok).toBe(true);
    // no payment before the read-back is confirmed
    expect(clientStep(o, "payment", "evt").ok).toBe(false);
    expect(clientStep(o, "readback", "typed yes").ok).toBe(true);
    // nothing is audited before the verified event
    expect((await tick(o, portsOf(), "2026-12-21", rules)).waitingFor)
      .toBe("payment");
    expect(clientStep(o, "payment", v.ok ? v.event.id : "").ok).toBe(true);
    const r = await tick(o, portsOf(), "2026-12-21", rules);
    expect(r.waitingFor).toBeNull();
    expect(o.done).toEqual(expect.arrayContaining(["audit-technical",
      "audit-onpage", "audit-local", "audit-geo", "change-set", "approval",
      "handover", "monthly-report"]));
    expect(o.set?.approval?.seat).toBe(rules.seat);
    const pack = o.pack ?? {};
    expect(Object.keys(pack)).toEqual(expect.arrayContaining([
      `guide.${lang}.md`, `change-set.${lang}.md`, "README.md"]));
    expect(pack[`guide.${lang}.md`]!.length).toBeGreaterThan(40);
  });
});
