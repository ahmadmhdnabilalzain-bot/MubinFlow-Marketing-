// LEDGER 4rp, 4sy: every order machine is reached from one door. A
// signed paid event (the sign-up flow's real call-back, forged one
// refused) puts the start unit; the unit's handler is the production
// starter; it hands the verified payment to the machine of the order's
// service, which marks the order paid and makes its first step.
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { workRound } from "@payroll/marketing-queue";
import {
  hostServices, loadTools, filesIn, machinesOf, orderStarter,
  type OrderMachine, type RunnerWiring,
} from "../src";
import {
  confirmSocialBrief, openSocialOrder, recordsPorts,
} from "@payroll/marketing-worker-service";
import { pgRecords } from "../src/kv";
import { logoWiring } from "../src/logo-wiring";
import { writeSocialForm } from "../src/social-form";
import { recordSearchStep, startSearchOrder }
  from "@payroll/marketing-worker-service";
import { CLIENT, freshDb, host } from "./kit";
// the pre-make pause (LEDGER 4tr) holds every visual step; no variable
// lifts it, so a test that makes with fakes opens the gate in code
import "../../../tools/lib/gate-testkit.mjs";
import { hashOf, headlineLines }
  // @ts-expect-error plain module of the tools
  from "../../../tools/lib/arabic-headlines.mjs";

const OID = "00000000-0000-4000-8000-0000000000a1";
const PRICES = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pr-")),
  "prices.json");
fs.writeFileSync(PRICES, JSON.stringify({ website: "2500.00",
  social: "900.00", search: "1200.00", logo: "600.00" }));

async function world(service: string, wire: (dir: string,
  tools: NonNullable<Awaited<ReturnType<typeof loadTools>>>) =>
RunnerWiring) {
  process.env["MARKETING_PRICES_FILE"] = PRICES;
  process.env["MARKETING_PAYMENTS"] = "1";
  const h = await host(await freshDb());
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "om-"));
  const tools = (await loadTools())!;
  const wiring = wire(dir, tools);
  h.useStartOrder(orderStarter(h, await machinesOf(h, wiring, "w")));
  const s = await hostServices(h).signup();
  const store = h.ports.store, at = new Date().toISOString();
  await store.create("operator-own", "client-number", { client:
    "operator-own", n: 12, owner: CLIENT, at });
  await store.create(CLIENT, "client-file", { client: CLIENT,
    number: "C-0012", strict: false, createdAt: at });
  await store.create(CLIENT, "signup-account", { client: CLIENT,
    business: "Demo Bakery", email: "o@demo.example",
    mobile: "+971500000000", createdAt: at });
  const { giveRecommendation } = await import("../../signup/tests/kit");
  await giveRecommendation({ host: { ports: { store } } } as never,
    CLIENT);
  const c = await s.flow.choose(CLIENT, "standard",
    { start: "2026-12-20", days: 45 }, service);
  if (!c.ok) throw new Error(c.message);
  const { loadFixture } = await import(
    "../../contract/tests/marketing-fixture");
  const f = loadFixture("client-brief");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await store.create(CLIENT, "document", { client: CLIENT,
    jobNumber: c.job, envelope: { ...base, client: CLIENT, version: 1,
      status: "signed-off", signOff: { by: "account-manager",
        date: "2026-12-20" }, clientApproval: { name: "Noor",
        role: "client-owner", date: "2026-12-20", proof: "chat" } },
    body: f["body"] } as never);
  const asked = await s.flow.pay(CLIENT, c.order.id,
    { success: "/ok", cancel: "/no" });
  expect(asked.ok).toBe(true);
  const o = (await s.book.order(CLIENT, c.order.id))!;
  const input = s.pending.get(o.session!)!;
  const ev = s.callPending({ id: "evt-1", kind: "paid", session: o.session!,
    client: CLIENT, period: input.period, amount: input.amount,
    currency: "AED" });
  const round = () => workRound({ db: h.db, now: h.time.ms, handlers:
    h.queue.handlers, id: "w", slots: 1, settings: h.queue.settings });
  return { h, s, ev, round, order: c.order.id, dir };
}

/** The orders that sign-up does not open yet (only the website is): the
 * unit the verified call-back puts for an order is put here directly;
 * each machine says by its own records whether the order is its. */
async function paidOther(service: string, wiring: RunnerWiring,
  before?: (h: Awaited<ReturnType<typeof host>>) => Promise<void>) {
  process.env["MARKETING_PAYMENTS"] = "1";
  const h = await host(await freshDb());
  h.useStartOrder(orderStarter(h, await machinesOf(h, wiring, "w")));
  await before?.(h);
  const at = new Date().toISOString();
  // the record the verified call-back settles for a paid order
  const made = await h.ports.store.create(CLIENT, "signup-payment", {
    id: "evt-o", client: CLIENT, order: OID, kind: "paid",
    amountFils: 100, at } as never);
  expect(made.ok ? "" : made.message).toBe("");
  await h.queue.enqueue({ client: CLIENT, kind: "website-order-start",
    key: `order:${OID}`, payload: { order: OID } });
  const round = () => workRound({ db: h.db, now: h.time.ms, handlers:
    h.queue.handlers, id: "w", slots: 1, settings: h.queue.settings });
  return { h, round };
}

/** Whether a line's text is one of the held lines of the client store
 * (org/client-arabic/held.json), its {slots} filled with anything. */
function heldText(text: string): boolean {
  const held = JSON.parse(fs.readFileSync(path.resolve(__dirname,
    "../../../org/client-arabic/held.json"), "utf8")).lines as Record<
    string, Record<string, string | string[]>>;
  const esc = (t: string) => t.replace(/[.*+?^$()|[\]\\]/g, "\\$&")
    .replace(/\{\w+\}/g, "\u0000").split("\u0000").join(".+");
  return Object.values(held).flatMap((g) => Object.values(g)).some((v) =>
    new RegExp(`^${esc(Array.isArray(v) ? v.join("") : v)}$`)
      .test(text));
}

/** The picked concept and the Arabic editor's recorded approval of its
 * headline (4qg, 4sm): the build waits for both. */
function approvedPick(dir: string) {
  const concept = { id: "idea-1", headline: "Fresh daily | طازج كل يوم" };
  const file = path.join(dir, "concept.json");
  fs.writeFileSync(file,
    JSON.stringify({ body: { landingConcepts: [concept] } }));
  return { records: { artifact: "website-concept", files: [file] },
    arabicHeadlines: { concept: concept.id, approved: true,
      hash: hashOf(headlineLines(concept)),
      models: ["claude-opus-5-5", "claude-sonnet-5-5"] } };
}

describe("a signed paid event reaches each order machine", () => {
  it("website: the payment reaches order.json and the build step runs",
    async () => {
      const calls: string[] = [];
      const w = await world("website", (dir, tools) => ({ env: {},
        order: { files: filesIn(dir), tools,
          flow: { main: async () => undefined },
          makers: new Proxy({}, { get: (_t, step: string) =>
            async () => { calls.push(step); return { records: [] }; } }) } }));
      const file = path.join(w.dir, CLIENT, "order.json");
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const ok = approvedPick(path.dirname(file));
      fs.writeFileSync(file, JSON.stringify({ client: CLIENT,
        arabicHeadlines: ok.arabicHeadlines,
        job: "client", jobNumber: "J-1", orderId: w.order, pictures: 5,
        shortlist: ["idea-1", "idea-2", "idea-3", "idea-4", "idea-5"],
        brand: { kind: "existing" }, orderVersion: 1, motion:
        { motion: "live-3d" }, picks: [{ pick: "idea-1" }], signed: [
          "website-concept", "website-concept-pictures", "website-visuals",
          "website-design", "website-motion"], records: [
          { artifact: "council-record" }, ok.records,
          { artifact: "concept-preview" },
          { artifact: "website-concept-pictures" }] }));
      expect((await w.s.callback(w.ev.body, "0".repeat(64))).ok).toBe(false);
      await w.round();
      expect(calls).toEqual([]); // a forged event moves nothing
      expect((await w.s.callback(w.ev.body, w.ev.signature)).ok).toBe(true);
      await w.round();
      const o = JSON.parse(fs.readFileSync(file, "utf8"));
      expect(o.payments).toHaveLength(1);
      expect(o.payments[0]).toMatchObject({ order: w.order, paid: true,
      event: { currency: "AED" } });
      expect(calls).toEqual(["website-build"]);
      await w.h.close();
    }, 60_000);
  it("website: the concept step waits for payment and runs after it, "
    + "with the order's real id (never the client's)", async () => {
    const flowCalls: string[][] = [];
    const w = await world("website", (dir, tools) => ({ env: {},
      order: { files: filesIn(dir), tools, makers: {},
        flow: { main: async (a: string[]) => { flowCalls.push(a); } } } }));
    expect(w.order).not.toBe(CLIENT);
    const file = path.join(w.dir, CLIENT, "order.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ client: CLIENT, job: "client",
      jobNumber: "J-1", orderId: w.order, pictures: 5, shortlist: ["a",
        "b", "c", "d", "e"], brand: { kind: "existing" }, orderVersion: 1,
      signed: ["floor-guidelines", "council-record"],
      records: [{ artifact: "council-record" }] }));
    const { runJobs } = await import("@payroll/marketing-worker-service");
    const { jobsEnv } = await import("../src/runner-steps");
    const env = jobsEnv(w.h, { env: {}, order: { files: filesIn(w.dir),
      tools: (await loadTools())!, makers: {},
      flow: { main: async (a: string[]) => { flowCalls.push(a); } } } }, "w");
    await runJobs(env, CLIENT, new Date().toISOString());
    expect(flowCalls).toEqual([]); // unpaid: no concept is made
    expect((await w.s.callback(w.ev.body, w.ev.signature)).ok).toBe(true);
    await w.round();
    expect(flowCalls.map((a) => a[2])).toEqual(["website-concept"]);
    const o = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(o.payments[0]).toMatchObject({ order: w.order, paid: true,
      event: { currency: "AED" } });
    const { queuedMessages } = await import(
      "../../worker-service/src/client-messages");
    const said = await queuedMessages(pgRecords(w.h.db, w.h.time.iso),
      CLIENT);
    expect(said.length).toBeGreaterThan(0);
    // both languages for the client: the Arabic is shown once the
    // group `order` has a passing record (the gate); until then the
    // client is sent the English in both fields, by the store's rule
    const { marketingClientArabicShown } = await import(
      "@payroll/contract");
    for (const m of said) {
      expect(m.en.length).toBeGreaterThan(5);
      if (marketingClientArabicShown("order")) {
        // Arabic letters, or a line the held store carries (4wa): its
        // text is English in both fields, exactly
        if (!/[\u0600-\u06FF]/.test(m.ar)) {
          expect(heldText(m.en), m.en).toBe(true);
          expect(m.ar).toBe(m.en);
        }
      } else expect(m.ar).toBe(m.en);
    }
    await w.h.close();
  }, 60_000);
  it("social: the payment runs the first set", async () => {
    const made: string[] = [];
    const piece = { id: "p1", kind: "post" as const, platform: "instagram",
      day: "2026-12-21", caption: { en: "Hello", ar: "مرحبا" }, files: [],
      standIn: true };
    const social = { orders: async () => [OID], facts: async () => ({
      briefConfirmed: true, paid: true, regulated: false, count: 1,
      business: "Demo" }),
    makeSet: async (_c: string, o: string) => { made.push(o);
      return { ok: true as const, pieces: [piece] }; },
    senior: async () => ({ ok: true as const }),
    repair: async (_c: string, _o: string, p: never) => p,
    revise: async (_c: string, _o: string, p: never) => p,
    acts: async () => [], settle: async () => undefined,
    deliver: async () => ({ ok: true as const, ref: "zips/x.zip",
      sha256: "a".repeat(64) }) };
    const w = await paidOther("social", { env: {}, social });
    await w.round();
    expect(made).toEqual([OID]);
    await w.h.close();
  }, 60_000);
  it("search: the payment is recorded on the order and the first "
    + "audit runs", async () => {
    const seen: string[] = [];
    const search = { rules: { seat: "performance-lead", escalateTo:
      "operations-manager", maxReturns: 2 },
    ports: { audit: async (step: string) => { seen.push(step);
      return []; }, approve: async (_s: unknown, seat: string) => ({
      seat, verdict: "approved" as const, at: "", notes: [] }),
    store: async () => undefined } };
    const w = await paidOther("search", { env: {},
      search: search as never }, async (h) => {
      // what the chat's hand-over files: the order, brief, read-back
      const rec = pgRecords(h.db, h.time.iso);
      await startSearchOrder(rec, CLIENT, OID, "https://demo.example/",
        false, undefined, ["en", "ar"]);
      await recordSearchStep(rec, CLIENT, OID, "brief");
      await recordSearchStep(rec, CLIENT, OID, "readback", "chat");
    });
    await w.round();
    expect(seen[0]).toBe("audit-technical");
    await w.h.close();
  }, 60_000);
  it("search: with no read-back on the order the payment waits and "
    + "nothing is audited", async () => {
    const seen: string[] = [];
    const search = { rules: { seat: "p", escalateTo: "o", maxReturns: 2 },
      ports: { audit: async (s: string) => { seen.push(s); return []; },
        approve: async () => ({}), store: async () => undefined } };
    const w = await paidOther("search", { env: {}, search: search as never },
      async (h) => {
        const rec = pgRecords(h.db, h.time.iso);
        await startSearchOrder(rec, CLIENT, OID, "https://demo.example/",
          false, undefined, ["en", "ar"]);
        await recordSearchStep(rec, CLIENT, OID, "brief");
      });
    await w.round();
    expect(seen).toEqual([]);
    await w.h.close();
  }, 60_000);
  it("campaigns: a hook is named like the logo's", async () => {
    const got: string[] = [];
    const campaigns: OrderMachine = { id: "campaigns",
      owns: (_c, o) => o === OID,
      paid: async (p) => { got.push(p.order); return { ok: true }; } };
    const w = await paidOther("paid-social", { env: {}, campaigns });
    await w.round();
    expect(got).toEqual([OID]);
    await w.h.close();
  }, 60_000);
  describe("social: the page study starts once the order is paid", () => {
    const social = { orders: async () => [OID], facts: async () => ({
      briefConfirmed: true, paid: true, regulated: false, count: 1,
      business: "Demo" }),
    makeSet: async () => ({ ok: true as const, pieces: [] }),
    senior: async () => ({ ok: true as const }),
    repair: async (_c: string, _o: string, p: never) => p,
    revise: async (_c: string, _o: string, p: never) => p,
    acts: async () => [], settle: async () => undefined,
    deliver: async () => ({ ok: true as const, ref: "zips/x.zip",
      sha256: "a".repeat(64) }) };
    const studies = async (h: { db: { query(q: string): Promise<{
      rows: Record<string, unknown>[] }> } }) =>
      (await h.db.query("select unique_key as key from queue_units "
        + "where kind = 'profile-study'")).rows.map((r) => String(r["key"]));
    it("queues it at the payment when the form is filed", async () => {
      const w = await paidOther("social", { env: {}, social },
        async (h) => {
          const r = await writeSocialForm(pgRecords(h.db, h.time.iso),
            CLIENT, OID, { platforms: [{ platform: "instagram",
              handle: "demo.bakes" }], goal: "orders", package: 1 });
          expect(r.ok).toBe(true);
        });
      expect(await studies(w.h)).toEqual([]);
      await w.round();
      expect(await studies(w.h)).toEqual([`study:${OID}`]);
      await w.h.close();
    }, 60_000);
    it("queues nothing at the payment while no form is filed",
      async () => {
        const w = await paidOther("social", { env: {}, social });
        await w.round();
        expect(await studies(w.h)).toEqual([]);
        await w.h.close();
      }, 60_000);
  });
  it("social: an order never opened is not paid by a stray event",
    async () => {
      process.env["MARKETING_PAYMENTS"] = "1";
      const h = await host(await freshDb());
      const records = pgRecords(h.db, h.time.iso);
      const m = (await machinesOf(h, { env: {}, social: recordsPorts(
        records, {} as never) }, "w")).find((x) => x.id === "social")!;
      expect(await m.owns(CLIENT, "ghost", "")).toBe(false);
      await h.close();
    }, 60_000);
  it("logo: a hook is named; with none joined the unit ends as not "
    + "connected, and a joined machine is called", async () => {
    const got: string[] = [];
    const logo: OrderMachine = { id: "logo", owns: (_c, o) => o === OID,
      paid: async (p) => { got.push(p.order); return { ok: true,
        first: "brief" }; } };
    const none = await paidOther("logo", { env: {} });
    await none.round();
    expect(got).toEqual([]);
    const rows = await none.h.db.query("select id, state, result from "
      + "queue_units where kind = 'website-order-start'");
    expect(String(rows.rows[0]!.state)).toBe("done");
    expect(JSON.stringify(rows.rows[0]!.result)).toContain("no order machine");
    const w = await paidOther("logo", { env: {}, logo });
    await w.round();
    expect(got).toEqual([OID]);
    await w.h.close();
  }, 60_000);
  it("logo: the signed intake's answers reach the order's file",
    async () => {
      process.env["MARKETING_PAYMENTS"] = "1";
      const h = await host(await freshDb());
      const at = new Date().toISOString();
      const put = await h.ports.store.create(CLIENT, "intake-chat", {
        client: CLIENT, service: "logo-identity", order: OID,
        status: "handed-over", sector: "food-drink", scenario: null,
        turns: [], brief: {}, briefVersion: 1, uploads: [],
        study: null, ready: true, startedAt: at,
        directionPicked: "refined-wordmark",
        floor: { names: { value: "Demo Bakery", at },
          feel: { value: "warm, friendly", at },
          usages: { value: "Shop sign, boxes", at } } } as never);
      expect(put.ok, JSON.stringify(put)).toBe(true);
      const m = logoWiring(h, () => ({ env: {} }) as never, "w").machine;
      await m.paid({ client: CLIENT, order: OID, at,
        event: { id: "evt-l2", amountFils: 100 } });
      const file = await pgRecords(h.db, h.time.iso).get<{
        intake?: unknown }>("logo-order-file", `${CLIENT}/${OID}`);
      expect(file?.intake).toEqual({ name: "Demo Bakery",
        sector: "food-drink", feelings: "warm, friendly",
        uses: "Shop sign, boxes", direction: "refined-wordmark",
        // 4zq: the client's one profile travels with the intake
        facts: ["brand: warm, friendly", "business: Demo Bakery",
          "answer: Shop sign, boxes"] });
      await h.close();
    }, 60_000);
  it("logo: with none wired, the host's own machine takes the payment "
    + "onto the order and says making waits (LEDGER 4tr)", async () => {
    process.env["MARKETING_PAYMENTS"] = "1";
    const h = await host(await freshDb());
    const ms = await machinesOf(h, { env: {} }, "w");
    const m = ms.find((x) => x.id === "logo")!;
    expect(await m.owns(CLIENT, OID, "logo-identity")).toBe(true);
    expect(await m.owns(CLIENT, OID, "website")).toBe(false);
    const p = { client: CLIENT, order: OID, at: new Date().toISOString(),
      event: { id: "evt-l1", amountFils: 100 } };
    const r = await m.paid(p);
    expect(r.ok).toBe(true);
    expect(r.message).toContain("making waits");
    const records = pgRecords(h.db, h.time.iso);
    expect(await records.get("logo-order-events", `${CLIENT}/${OID}`))
      .toEqual([{ kind: "intake" }, { kind: "brief-confirmed" },
        { kind: "paid", at: expect.any(String) }]);
    await m.paid(p);
    expect((await records.get<unknown[]>("logo-order-events",
      `${CLIENT}/${OID}`))!.length).toBe(3);
    await h.close();
  }, 60_000);
});
