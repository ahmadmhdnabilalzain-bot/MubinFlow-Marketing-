// The SEO, GEO and related services journey (LEDGER 4sy, 5di, 4re,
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
import {
  clientApprove, clientComment, watchSilence,
} from "../../packages/worker-service/src/search-client";
import type { Approval, FindingIn }
  from "../../packages/worker-service/src/search-set";
import {
  machinesOf, orderStarter, searchWiring, type Ask,
} from "../../packages/host-prod/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { clientTold } from "../../packages/worker-service/src/client-told";
import { noteNudge, reminded }
  from "../../packages/worker-service/src/silence-nudge";
import { queueClientMessage }
  from "../../packages/worker-service/src/client-messages";
import { marketingChatKey } from "../../packages/contract/src";
import { chatAct, noChatReviewer }
  from "../../apps/web/src/server/chat-run";
import { startSearchFromChat }
  from "../../apps/web/src/server/search-start";
import { stripePay } from "../../packages/pay-stripe/src";
import { LANGS, signedPaid, Trail, type Lang } from "./kit";
import { fillSearchForm, payAndStart, signUp, world } from "./world";
import { sendMail } from "./mail";

const approvals = JSON.parse(readFileSync(new URL(
  "../../org/approvals.json", import.meta.url), "utf8"));
const matter = approvals.matters.performance;
const rules = { seat: matter.seat as string, escalateTo:
  approvals.escalation[matter.seat] as string };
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
type Said = { key: string; kind: string; link?: string };
const portsOf = (said: Said[] = [], zips: string[] = []): SearchPorts => ({
  audit: async (step) => F[step] ?? [],
  approve: async (_s, seat): Promise<Approval> => ({ seat,
    verdict: "approved", at: "", notes: [] }),
  store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip",
  storeZip: async (_o, name) => { zips.push(name); },
  tell: async (_o, key, kind, _line, _at, link) => {
    if (!said.some((m) => m.key === key)) said.push({ key, kind,
      ...(link ? { link } : {}) });
  },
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
        site: { value: site.url, at },
        language: { value: "English and Arabic", at } } }, got.version);
    expect(signed.ok).toBe(true);
    const records = pgRecords(w.db, w.h.time.iso);
    const started = await startSearchFromChat(chatPorts, records, client);
    expect(started).toMatchObject({ started: true });
    t.did("chat-handed-over");
    const ask: Ask = async () => JSON.stringify({ verdict: "approved",
      notes: ["every change is grounded in the audit"] });
    const out = mkdtempSync(path.join(tmpdir(), "seo-"));
    const wiring = { env: {}, search: searchWiring({ ask, out, rules,
      maxPages: 4, gapMs: 0, allowLocal: true }) };
    w.h.useStartOrder(orderStarter(w.h, await machinesOf(w.h, wiring,
      "journey")));
    await fillSearchForm(w, client, order.id);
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
      "change-set", "approval", "preview"]));
    // the client steps follow the preview (SEO-10 to SEO-13): the
    // hand-over waits for the client's approval, never before
    expect(rec?.done).not.toContain("handover");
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
    const o = newOrder("S-1", "c1", "https://client.example/", true, undefined,
      ["en", "ar"]);
    expect(clientStep(o, "brief").ok).toBe(true);
    // no payment before the read-back is confirmed
    expect(clientStep(o, "payment", "evt").ok).toBe(false);
    expect(clientStep(o, "readback", "typed yes").ok).toBe(true);
    // nothing is audited before the verified event
    expect((await tick(o, portsOf(), "2026-12-21", rules)).waitingFor)
      .toBe("payment");
    expect(clientStep(o, "payment", v.ok ? v.event.id : "").ok).toBe(true);
    const r0 = await tick(o, portsOf(), "2026-12-21", rules);
    // SEO-10 and SEO-11: the change set is shown, and the client decides
    expect(r0.waitingFor).toBe("client-approval");
    expect(clientApprove(o).ok).toBe(true);
    const r = await tick(o, portsOf(), "2026-12-21", rules);
    expect(r.waitingFor).toBeNull();
    expect(o.done).toEqual(expect.arrayContaining(["audit-technical",
      "audit-onpage", "audit-local", "audit-geo", "change-set", "approval",
      "handover"]));
    // the report is of the month after the hand-over: not made in it
    await tick(o, portsOf(), "2027-01-20", rules);
    expect(o.done).not.toContain("monthly-report");
    await tick(o, portsOf(), "2027-01-21", rules);
    await tick(o, portsOf(), "2027-01-22", rules);
    expect(o.done.filter((d) => d === "monthly-report")).toHaveLength(1);
    expect(o.set?.approval?.seat).toBe(rules.seat);
    const pack = o.pack ?? {};
    expect(Object.keys(pack)).toEqual(expect.arrayContaining([
      `guide.${lang}.md`, `change-set.${lang}.md`, "README.md"]));
    expect(pack[`guide.${lang}.md`]!.length).toBeGreaterThan(40);
  });
});

describe("seo-geo client steps (SEO-10 to SEO-13)", () => {
  const T0 = "2026-12-21T08:00:00Z";
  const at = (h: number) => new Date(Date.parse(T0) + h * 3_600_000)
    .toISOString();
  const start = async (said: Said[], zips: string[]) => {
    const o = newOrder("S-2", "c1", "https://client.example/", false,
      undefined, ["en", "ar"]);
    for (const [s, p] of [["brief"], ["readback", "yes"],
      ["payment", "evt"]] as const) clientStep(o, s, p);
    await tick(o, portsOf(said, zips), T0, rules);
    return o;
  };
  it("SEO-10: a preview link is mailed the moment the set waits",
    async () => {
      const said: Said[] = [];
      const o = await start(said, []);
      expect(said.map((m) => m.kind)).toEqual(["preview"]);
      expect(said[0]!.link).toContain("/client/messages?piece=");
    });
  /** The order of a signed-up client, its mail queued in the product's
   * outbox and sent by the runner's own steps; silence reads the send. */
  const mailed = async (said: Said[], zips: string[]) => {
    const w = await world();
    const up = await signUp(w, "search-optimisation");
    const records = pgRecords(w.db, w.h.time.iso);
    const base = portsOf(said, zips);
    const host = { ports: w.h.ports };
    const ports: SearchPorts = { ...base,
      tell: async (o, key, kind, line, when, link) => {
        await base.tell!(o, key, kind, line, when, link);
        await queueClientMessage({ host, records } as never, {
          client: o.client, key, kind, at: when, ...line,
          ...(link ? { link } : {}) });
      },
      heard: (o, key, shownAt, now) => clientTold(host.ports as never,
        records, o.client, { base: key, keys: [key], shownAt, now }),
      nudge: {
        reminded: (o, base, end, now) => reminded({ host, records } as never,
          o.client, { base, scope: `search/${o.id}`, end, now }),
        sent: (o, base, n) => noteNudge(records, o.client, base, n) } };
    const go = async (h: number, run: () => Promise<unknown>) => {
      w.clock.set(Date.parse(at(h)));
      await run();
      await sendMail(w);
    };
    return { client: up.client, ports, go };
  };
  it("SEO-11: one reminder at 24 h, approval by silence after 48 h",
    async () => {
      const said: Said[] = [];
      const zips: string[] = [];
      const m = await mailed(said, zips);
      const o = newOrder("S-2", m.client, "https://client.example/", false,
        undefined, ["en", "ar"]);
      for (const [s, p] of [["brief"], ["readback", "yes"],
        ["payment", "evt"]] as const) clientStep(o, s, p);
      await m.go(0, () => tick(o, m.ports, T0, rules));
      await m.go(25, () => watchSilence(o, m.ports, at(25)));
      expect(said.map((x) => x.kind)).toEqual(["preview", "reminder"]);
      await m.go(49, () => tick(o, m.ports, at(49), rules));
      expect(o.approvedBy).toBe("silence");
      expect(zips).toEqual(["search-pack.zip"]);
    });
  it("SEO-12: two revision rounds, then a new set is offered", async () => {
    const said: Said[] = [];
    const o = await start(said, []);
    expect((await clientComment(o, portsOf(said), "change the title "
      + "wording", T0)).ok).toBe(true);
    await tick(o, portsOf(said), at(1), rules);
    expect(said.filter((m) => m.kind === "preview")).toHaveLength(2);
    expect((await clientComment(o, portsOf(said), "again", at(2))).ok)
      .toBe(true);
    await tick(o, portsOf(said), at(3), rules);
    expect((await clientComment(o, portsOf(said), "a third", at(4))).ok)
      .toBe(false);
  });
  it("SEO-13: delivery is a zip with the set-up guides, both languages",
    async () => {
      const said: Said[] = [];
      const zips: string[] = [];
      const o = await start(said, zips);
      clientApprove(o);
      await tick(o, portsOf(said, zips), T0, rules);
      expect(o.zip?.paths).toEqual(expect.arrayContaining(["guide.en.md",
        "guide.ar.md", "change-set.en.md", "change-set.ar.md"]));
      expect(o.zip!.paths.some((p) => p.startsWith("guide/"))).toBe(true);
      expect(said.at(-1)!.key).toMatch(/delivery/);
    });
});
