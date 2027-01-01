// The scheduling order's doors on the production host: off until named,
// the key from the vault only, nothing sent while `live` is off, the
// handler on the queue, the order on the clock, the spend rule real.
import { marketingFixture } from "@payroll/marketing/marketing";
import { describe, expect, it, vi } from "vitest";
import {
  SCHEDULE_ORDERS, scheduleOrderJobs,
} from "@payroll/marketing-worker-service";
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

/** An opened client's records, which the post step judges against. */
async function opened(h: Awaited<ReturnType<typeof host>>) {
  for (const [c, name] of [["switch", "switch"],
    ["settings", "client-settings"], ["profile", "client-profile"]] as
    const) {
    const w = await h.ports.store.create("demo-bakery", c,
      { ...marketingFixture(name), client: "demo-bakery" } as never);
    expect(w).toMatchObject({ ok: true });
  }
}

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
      await expect(ports!.zernio.pauseCampaign("c1", "facebook"))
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
        kind: "social-post", key: "k1", payload: {
          order: "O-1", piece: "p1", platform: "x", accountId: "a1" } });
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
    await rec.put("social-form", "demo-bakery/s1", { platforms: [{
      platform: "instagram", handle: "" }], goal: "g", package: 1,
    answers: {} });
    await rec.put("social-order", "demo-bakery/s1", { step: "x", since: "",
      pieces: [{ id: "a", kind: "post", platform: "instagram", day: "",
        caption: { en: "Fresh", ar: "طازج" }, files: ["a.png"],
        standIn: false, status: "approved", approvedBy: "client",
        stage: "first", reminded: false, revised: false,
        shownAt: "2026-12-19T08:00:00Z" }] });
    await opened(h);
    const env = jobsEnv(h, { env: {}, schedule: ports } as never, "t");
    const ran = await runJobs(env, "demo-bakery", h.time.iso());
    expect(ran.some((x) => x.job === "schedule-order:o1")).toBe(true);
    // only this order's kind has a handler: other units are not its own
    const round = () => workRound({ db: h.db, now: h.time.ms, id: "w1",
      slots: 4, handlers: { "social-post": h.queue.handlers["social-post"]! },
      settings: h.queue.settings });
    expect(await round()).toBeGreaterThanOrEqual(1);
    expect(fake.posts.size).toBe(1);
    const sent = fake.calls.find((c) => c.url.endsWith("/posts"))!
      .body as { platforms: { accountId: string;
      platformOptions?: unknown }[] };
    expect(sent.platforms[0]!.accountId).toBe("ig1");
    expect(sent.platforms[0]!.platformOptions).toEqual({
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
      await opened(h);
      const env = jobsEnv(h, { env: {}, schedule: ports } as never, "t");
      await runJobs(env, "demo-bakery", h.time.iso());
      await workRound({ db: h.db, now: h.time.ms, id: "w1", slots: 4,
        handlers: { "social-post": h.queue.handlers["social-post"]! },
        settings: h.queue.settings });
      expect(fake.posts.size).toBe(0);
      expect(fake.calls.some((c) => c.method === "POST")).toBe(false);
    }, 60_000);
});

describe("the scheduling starts with the paid content order (4ul)", () => {
  const paid = { client: "demo-bakery", order: "s1",
    at: "2026-12-07T09:00:00Z" };
  it("paid, the record is written once with the content order's id, and "
    + "the payment is not said again; waiting if no connector",
  async () => {
    const { openScheduling } = await import(
      "@payroll/marketing-worker-service");
    const { queuedMessages } = await import(
      "../../worker-service/src/client-messages");
    const h = await host(await freshDb());
    const e = jobsEnv(h, { env: {} } as never, "t");
    const rec = await openScheduling(e, paid, false);
    expect(rec.contentOrder).toBe("s1");
    await openScheduling(e, paid, false); // the same payment twice
    const recs = pgRecords(h.db, h.time.iso);
    expect((await recs.list(SCHEDULE_ORDERS)).map((x) => x.key))
      .toEqual(["demo-bakery/s1"]);
    const msgs = await queuedMessages(recs, "demo-bakery");
    expect(msgs).toEqual([]);
  }, 60_000);
  it("an ads (paid-social) payment does not start any scheduling",
    async () => {
      const { machinesOf } = await import("../src");
      const h = await host(await freshDb());
      const ms = await machinesOf(h, { env: {} } as never, "t");
      const owners = await Promise.all(ms.map((m) => m.owns("c", "o",
        "paid-social")));
      expect(ms.length).toBeGreaterThan(0);
      // every machine was asked, and each said no
      expect(owners).toEqual(ms.map(() => false));
    }, 60_000);
  it("the order stops when the content order is closed", async () => {
    const h = await host(await freshDb(), WITH_KEY, ON);
    const ports = (await registerSchedule(h))!;
    const rec = pgRecords(h.db, h.time.iso);
    await rec.put(SCHEDULE_ORDERS, "demo-bakery/s1", { profileId: "p1",
      platforms: ["instagram"], campaign: false, periodStart: "2026-12-01",
      periodDays: 30, contentOrder: "s1" });
    expect((await ports.config("demo-bakery", "s1")).closed).toBeUndefined();
    await rec.put("social-order", "demo-bakery/s1", { step: "closed",
      since: "", pieces: [], closed: true });
    expect((await ports.config("demo-bakery", "s1")).closed).toBe(true);
  }, 60_000);
});

describe("the content order's files on the host", () => {
  it("reads <base>/pieces/<client>/<order>/<name>, by name only", async () => {
    const fs = await import("node:fs");
    const os = await import("node:os");
    const path = await import("node:path");
    const { socialFiles } = await import("../src/schedule-doors");
    const base = fs.mkdtempSync(path.join(os.tmpdir(), "sf-"));
    const dir = path.join(base, "pieces", "demo-bakery", "s1");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "a.png"), new Uint8Array([1, 2, 3]));
    fs.writeFileSync(path.join(base, "secret.png"), new Uint8Array([9]));
    const f = socialFiles(base);
    expect(await f.read("demo-bakery", "s1", "a.png")).toEqual(
      new Uint8Array([1, 2, 3]));
    expect(await f.read("demo-bakery", "s1", "missing.png")).toBeNull();
    // planted: a path out of the folder is never read
    expect(await f.read("demo-bakery", "s1", "../../../secret.png"))
      .toBeNull();
    expect(await f.read("..", "s1", "a.png")).toBeNull();
    expect(await f.read("demo-bakery", "s1/../s1", "a.png")).toBeNull();
  });
  it("the host sends a piece whose file is read from that folder",
    async () => {
      const fs = await import("node:fs");
      const os = await import("node:os");
      const path = await import("node:path");
      const { fakeZernio } = await import(
        "@payroll/marketing-connect-zernio");
      const { runJobs } = await import("@payroll/marketing-worker-service");
      const { workRound } = await import("@payroll/marketing-queue");
      const base = fs.mkdtempSync(path.join(os.tmpdir(), "sf2-"));
      const dir = path.join(base, "pieces", "demo-bakery", "s1");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, "a.png"), new Uint8Array(32).fill(2));
      const fake = fakeZernio([{ accountId: "ig1", platform: "instagram",
        username: "b", profileId: "p1", ads: false }]);
      const live = { ...ON, vendors: { ...ON.vendors, zernio: {
        ...ON.vendors.zernio, live: true } } };
      const h = await host(await freshDb(), WITH_KEY, live);
      const ports = (await registerSchedule(h, { http: fake.http,
        maySpend: async () => ({ ok: true }), env: {
          MARKETING_SOCIAL_DIR: base } }))!;
      const rec = pgRecords(h.db, h.time.iso);
      await rec.put(SCHEDULE_ORDERS, "demo-bakery/o1", { profileId: "p1",
        platforms: ["instagram"], campaign: false, periodStart:
        "2026-12-01", periodDays: 30, contentOrder: "s1" });
      await rec.put("social-form", "demo-bakery/s1", { platforms: [{
        platform: "instagram", handle: "" }], goal: "g", package: 1,
      answers: {} });
      await rec.put("social-order", "demo-bakery/s1", { step: "x",
        since: "", pieces: [{ id: "a", kind: "post", platform:
          "instagram", day: "", caption: { en: "Fresh", ar: "طازج" },
        files: ["a.png"], standIn: false, status: "approved",
        approvedBy: "client", stage: "first", reminded: false,
        revised: false, shownAt: "2026-12-19T08:00:00Z" }] });
      await opened(h);
      const env = jobsEnv(h, { env: {}, schedule: ports } as never, "t");
      await runJobs(env, "demo-bakery", h.time.iso());
      await workRound({ db: h.db, now: h.time.ms, id: "w1", slots: 4,
        handlers: { "social-post": h.queue.handlers["social-post"]! },
        settings: h.queue.settings });
      expect(fake.uploads.size).toBe(1);
      expect([...fake.uploads.values()][0]!.bytes).toBe(32);
      expect(fake.posts.size).toBe(1);
    }, 60_000);
});

describe("a held scheduling order on the owner's Health view", () => {
  it("planted: no form is a held job, counted in runs.held, with its "
    + "why, and cleared once the form is filed", async () => {
    // a stand-in for the scheduling vendor: tests reach nobody outside
    vi.stubGlobal("fetch", async () => new Response("{}", { status: 503 }));
    const h = await host(await freshDb(), WITH_KEY, ON);
    const ports = (await registerSchedule(h))!;
    const rec = pgRecords(h.db, h.time.iso);
    await rec.put(SCHEDULE_ORDERS, "demo-bakery/o1", { profileId: "p1",
      platforms: ["instagram"], campaign: false, periodStart: "2026-12-01",
      periodDays: 30, contentOrder: "s1" });
    const env = jobsEnv(h, { env: {}, schedule: ports } as never, "t");
    const at = h.time.iso();
    const ran = await scheduleOrderJobs(env, ports, "demo-bakery", at);
    expect(ran).toEqual([{ job: "schedule-order:o1", slot:
      "no social form on the order", state: "held" }]);
    const read = async () => {
      const r = await h.alerts.port.read(h.time.iso());
      if (!r.ok) throw new Error("health unreadable");
      return r.snapshot;
    };
    const s = await read();
    expect(s.runs.held).toBe(1);
    expect(s.heldOrders).toEqual([{ client: "demo-bakery", unit:
      "schedule-order:o1", why: "no social form on the order", since: at }]);
    await rec.put("social-form", "demo-bakery/s1", { platforms: [{
      platform: "instagram", handle: "" }], goal: "g", package: 1,
    answers: {} });
    await scheduleOrderJobs(env, ports, "demo-bakery", at);
    const t = await read();
    expect(t.runs.held).toBe(0);
    expect(t.heldOrders).toEqual([]);
    vi.unstubAllGlobals();
  });
});

describe("the files a client attached to a content order", () => {
  it("are named by their bytes from the order form's index", async () => {
    const { mkdtempSync, mkdirSync, writeFileSync } =
      await import("node:fs");
    const os = await import("node:os");
    const path = await import("node:path");
    const { socialFiles } = await import("../src/social-files");
    const base = mkdtempSync(path.join(os.tmpdir(), "own-"));
    const dir = path.join(base, "files", "c1", "o1");
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, "index.json"),
      JSON.stringify([{ id: "promo", sha256: "a".repeat(64) }]));
    const f = socialFiles(base);
    expect(await f.theirs!("c1", "o1")).toEqual(["a".repeat(64)]);
    expect(await f.theirs!("c1", "o2")).toEqual([]);
    expect(await f.theirs!("..", "o1")).toEqual([]);
  });
});
