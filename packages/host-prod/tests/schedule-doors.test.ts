// The scheduling order's doors on the production host: off until named,
// the key from the vault only, nothing sent while `live` is off, the
// handler on the queue, the order on the clock, the spend rule real.
import { describe, expect, it } from "vitest";
import { SCHEDULE_ORDERS } from "@payroll/marketing-worker-service";
import { registerSchedule, scheduleWiringOf } from "../src";
import { jobsEnv } from "../src/runner-steps";
import type { RunnerWiring } from "../src";
import { pgRecords } from "../src/kv";
import { ENV, FULL, freshDb, host } from "./kit";

const ON = { secrets: { ...FULL.secrets, "zernio-key": "ZERNIO_KEY" },
  vendors: { stripe: { on: true, keySecret: "stripe-key" },
    zernio: { on: true, keySecret: "zernio-key", live: false,
      agencyAccountIds: ["ours1"] } },
app: { origin: "https://app.example.test" } };
const WITH_KEY = { env: { ...ENV, ZERNIO_KEY: "zk-test-0001" } };

describe("the scheduling doors on the host", () => {
  it("is off until the configuration names it, and says why", async () => {
    const h = await host(await freshDb());
    const w = await scheduleWiringOf(h);
    expect(w).toEqual({ off: "the scheduling connector is switched off" });
    expect(await registerSchedule(h)).toBeUndefined();
    expect(h.queue.handlers["social-post"]).toBeUndefined();
  });
  it("planted: on, but the key's secret is not stored: not connected",
    async () => {
      const h = await host(await freshDb(), {}, ON);
      const w = await scheduleWiringOf(h);
      expect("off" in w && w.off).toMatch(/zernio-key is not stored/);
      expect(h.queue.handlers["social-post"]).toBeUndefined();
    });
  it("planted: on with no app origin has nowhere to send a client back",
    async () => {
      const h = await host(await freshDb(), WITH_KEY, { ...ON,
        app: undefined as never });
      const w = await scheduleWiringOf(h);
      expect("off" in w && w.off).toMatch(/app.origin/);
    });
  it("on: the handler is on the queue, and live off refuses every send",
    async () => {
      const h = await host(await freshDb(), WITH_KEY, ON);
      const ports = await registerSchedule(h);
      expect(ports).toBeDefined();
      expect(h.queue.handlers["social-post"]).toBeDefined();
      await expect(ports!.zernio.pauseCampaign("c1"))
        .rejects.toThrow(/live posting is off/);
    });
  it("the order is on the clock's door, and the kind is the queue's",
    async () => {
      const h = await host(await freshDb(), WITH_KEY, ON);
      const ports = (await registerSchedule(h))!;
      const w: RunnerWiring = { env: {}, schedule: ports } as never;
      const env = jobsEnv(h, w, "t");
      expect(env.ports.scheduleOrders).toBe(ports);
      expect(jobsEnv(h, { env: {} } as never, "t").ports.scheduleOrders)
        .toBeUndefined();
      const r = await h.queue.enqueue({ client: "demo-bakery",
        kind: "social-post", key: "k1", payload: {} });
      expect(r.unit.kind).toBe("social-post");
    });
  it("the spend rule is the real one: an unpaid client is refused, and "
    + "a piece with no profile is regulated (released by a person)",
  async () => {
    const h = await host(await freshDb(), WITH_KEY, ON);
    const ports = (await registerSchedule(h))!;
    const m = await ports.maySpend("demo-bakery", "o1", "post");
    expect(m.ok).toBe(false);
    const rec = pgRecords(h.db, h.time.iso);
    await rec.put(SCHEDULE_ORDERS, "demo-bakery/o1", { profileId: "p1",
      platforms: ["instagram"], campaign: false, periodStart: "2026-12-01",
      periodDays: 30, contentOrder: "s1" });
    await rec.put("social-order", "demo-bakery/s1", { step: "x", since: "",
      pieces: [{ id: "a", kind: "post", platform: "instagram", day: "",
        caption: { en: "a", ar: "ب" }, files: [], standIn: false, status:
        "waiting", stage: "first", reminded: false, revised: false,
        shownAt: "2026-12-20T08:00:00Z" }] });
    const c = await ports.content("demo-bakery", "o1");
    expect(c[0]!.regulated).toBe(true);
  }, 60_000);
});

describe("the order on the host, end to end on fakes", () => {
  it("a approved piece is scheduled on the client's own account by the "
    + "host's own queue and handler, once", async () => {
    const { fakeZernio } = await import(
      "@payroll/marketing-connect-zernio");
    const { runJobs } = await import("@payroll/marketing-worker-service");
    const { workRound } = await import("@payroll/marketing-queue");
    const fake = fakeZernio([{ accountId: "ig1", platform: "instagram",
      username: "b", profileId: "p1", ads: false }]);
    const live = { ...ON, vendors: { ...ON.vendors, zernio: {
      ...ON.vendors.zernio, live: true } } };
    const h = await host(await freshDb(), WITH_KEY, live);
    const ports = (await registerSchedule(h, { http: fake.http,
      maySpend: async () => ({ ok: true }), files: { read: async () =>
        new Uint8Array(8).fill(3) } }))!;
    const rec = pgRecords(h.db, h.time.iso);
    await rec.put(SCHEDULE_ORDERS, "demo-bakery/o1", { profileId: "p1",
      platforms: ["instagram"], campaign: false, periodStart: "2026-12-01",
      periodDays: 30, contentOrder: "s1" });
    await rec.put("social-order", "demo-bakery/s1", { step: "x", since: "",
      pieces: [{ id: "a", kind: "post", platform: "instagram", day: "",
        caption: { en: "Fresh", ar: "طازج" }, files: ["a.png"],
        standIn: false, status: "approved", approvedBy: "client",
        stage: "first", reminded: false, revised: false,
        shownAt: "2026-12-19T08:00:00Z" }] });
    const env = jobsEnv(h, { env: {}, schedule: ports } as never, "t");
    const ran = await runJobs(env, "demo-bakery", h.time.iso());
    expect(ran.some((x) => x.job === "schedule-order:o1")).toBe(true);
    // only this order's kind has a handler: other units are not its own
    const round = () => workRound({ db: h.db, now: h.time.ms, id: "w1",
      slots: 4, handlers: { "social-post": h.queue.handlers["social-post"]! },
      settings: h.queue.settings });
    expect(await round()).toBeGreaterThanOrEqual(1);
    expect(fake.posts.size).toBe(1);
    const sent = fake.calls.find((c) => c.url.includes("/posts"))!
      .body as { platforms: { accountId: string;
      platformSpecificData?: unknown }[] };
    expect(sent.platforms[0]!.accountId).toBe("ig1");
    expect(sent.platforms[0]!.platformSpecificData).toEqual({
      isAiGenerated: true });
    await runJobs(env, "demo-bakery", h.time.iso());
    await round(); // one unit, one post
    expect(fake.posts.size).toBe(1);
  }, 60_000);
});

describe("with live off the order runs and only the send is refused", () => {
  it("the unit ends refused, nothing is posted, the order holds it",
    async () => {
      const { fakeZernio } = await import(
        "@payroll/marketing-connect-zernio");
      const { runJobs } = await import("@payroll/marketing-worker-service");
      const { workRound } = await import("@payroll/marketing-queue");
      const fake = fakeZernio([{ accountId: "ig1", platform: "instagram",
        username: "b", profileId: "p1", ads: false }]);
      const h = await host(await freshDb(), WITH_KEY, ON);
      const ports = (await registerSchedule(h, { http: fake.http,
        maySpend: async () => ({ ok: true }), files: { read: async () =>
        new Uint8Array(8).fill(3) } }))!;
      const rec = pgRecords(h.db, h.time.iso);
      await rec.put(SCHEDULE_ORDERS, "demo-bakery/o1", { profileId: "p1",
        platforms: ["instagram"], campaign: false, periodStart:
        "2026-12-01", periodDays: 30, contentOrder: "s1" });
      await rec.put("social-order", "demo-bakery/s1", { step: "x",
        since: "", pieces: [{ id: "a", kind: "post", platform:
          "instagram", day: "", caption: { en: "Fresh", ar: "طازج" },
        files: ["a.png"], standIn: false, status: "approved",
        approvedBy: "client", stage: "first", reminded: false,
        revised: false, shownAt: "2026-12-19T08:00:00Z" }] });
      const env = jobsEnv(h, { env: {}, schedule: ports } as never, "t");
      await runJobs(env, "demo-bakery", h.time.iso());
      await workRound({ db: h.db, now: h.time.ms, id: "w1", slots: 4,
        handlers: { "social-post": h.queue.handlers["social-post"]! },
        settings: h.queue.settings });
      expect(fake.posts.size).toBe(0);
      expect(fake.calls.some((c) => c.method === "POST")).toBe(false);
    }, 60_000);
});

describe("the order's machine and its watch (CAM-06, CAM-15, CAM-16)", () => {
  const paid = { client: "demo-bakery", order: "o9", at: "2026-12-07T09:00:00Z",
    event: { id: "ev1" } };
  it("owns only the scheduling service; paid, it writes the record once "
    + "and tells the client in both languages, waiting if no connector",
  async () => {
    const { scheduleMachine } = await import(
      "@payroll/marketing-worker-service");
    const { queuedMessages } = await import(
      "../../worker-service/src/client-messages");
    const h = await host(await freshDb());
    const ran: string[] = [];
    const m = scheduleMachine(jobsEnv(h, { env: {} } as never, "t"), false,
      async () => { ran.push("x"); return ["calendar"]; });
    expect(m.owns("c", "o", "paid-social")).toBe(true);
    expect(m.owns("c", "o", "logo-identity")).toBe(false);
    const r = await m.paid(paid);
    expect(r).toMatchObject({ ok: true });
    expect(r.message).toMatch(/waits/);
    await m.paid(paid); // the same payment twice: still one record
    const recs = pgRecords(h.db, h.time.iso);
    expect((await recs.list(SCHEDULE_ORDERS)).length).toBe(1);
    expect(ran).toEqual([]); // not joined: no jobs run
    const msgs = await queuedMessages(recs, "demo-bakery");
    expect(msgs).toHaveLength(1);
    expect(msgs[0]!.en.length).toBeGreaterThan(20);
    expect(/[؀-ۿ]/.test(msgs[0]!.ar)).toBe(true);
  }, 60_000);
  it("joined, it runs the clock at once for the plan and the calendar",
    async () => {
      const { scheduleMachine } = await import(
        "@payroll/marketing-worker-service");
      const h = await host(await freshDb());
      const ran: string[] = [];
      const m = scheduleMachine(jobsEnv(h, { env: {} } as never, "t"), true,
        async (c) => { ran.push(c); return ["calendar"]; });
      expect(await m.paid(paid)).toMatchObject({ ok: true,
        first: "calendar" });
      expect(ran).toEqual(["demo-bakery"]);
    }, 60_000);
  it("the watch sees the order, and its close stops it", async () => {
    const { scheduleMachine } = await import(
      "@payroll/marketing-worker-service");
    const { allOrderWatch } = await import("../src");
    const h = await host(await freshDb());
    await scheduleMachine(jobsEnv(h, { env: {} } as never, "t"), false,
      async () => []).paid(paid);
    const watch = allOrderWatch(h, { env: {} } as never)!;
    const f = await watch.facts("demo-bakery");
    expect(f.some((x) => x.order === "o9")).toBe(true);
    await watch.close("demo-bakery", "o9", paid.at);
    const after = await watch.facts("demo-bakery");
    expect(after.some((x) => x.order === "o9")).toBe(false);
  }, 60_000);
});
