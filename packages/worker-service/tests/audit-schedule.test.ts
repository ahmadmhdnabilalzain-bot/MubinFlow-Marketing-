import { describe, expect, it } from "vitest";
import {
  fakeZernio, type Http,
} from "@payroll/marketing-connect-zernio";
import { memoryRecords } from "../src/records";
import { clientRecords } from "./client-records";
import { SERVICE_DEFAULTS } from "../src/settings";
import { queuedMessages } from "../src/client-messages";
import {
  ORDERS, schedulePorts, type ScheduleDoors,
} from "../src/schedule-ports";
import { postHandler } from "../src/schedule-post-handler";
import { scheduleOrderJobs } from "../src/schedule-order";
import { report } from "../src/schedule-campaign";
import { ACCOUNTS } from "./schedule-kit";

const NOW = "2026-12-21T06:00:00Z";
const piece = { id: "a", kind: "post", platform: "instagram",
  day: "2026-12-23", caption: { en: "Fresh bread", ar: "خبز طازج" },
  files: ["a.png"], standIn: false, status: "approved",
  approvedBy: "client", stage: "first", reminded: false, revised: 0,
  shownAt: "2026-12-20T08:00:00Z" };

type Unit = { payload: never; attempts: number };

function rig(o: { post?: "refuse" | "down" } = {}) {
  const records = memoryRecords();
  const fake = fakeZernio([...ACCOUNTS]);
  const units: { payload?: unknown; uniqueKey?: string | undefined }[] =
    [];
  const http: Http = async (r) => {
    if (o.post && /\/posts$/.test(new URL(r.url).pathname)) {
      if (o.post === "down") throw new Error("network is down");
      return { status: 400, body: { error: "no" } } as never;
    }
    return fake.http(r);
  };
  let onEnqueue: ((u: unknown) => Promise<void>) | undefined;
  const d: ScheduleDoors = { records, http, now: () => NOW,
    settings: { agencyAccountIds: ["ours1"], zernio: { keySecret: "k",
      redirectUrl: "https://app.example/linked", live: true } },
    secrets: { get: async () => "sekret-123" },
    files: { read: async () => new Uint8Array(8).fill(3) },
    socialFacts: async () => ({ regulated: false }),
    maySpend: async () => ({ ok: true }),
    enqueue: async (u) => { if (units.some((x) => x.uniqueKey
      === u.uniqueKey)) return; units.push(u); await onEnqueue?.(u); } };
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t", ports: {},
    host: { run: {}, ports: clientRecords().ports } } as never;
  const social = (closed = false) => records.put("social-order",
    "demo-bakery/s1", { step: "x", since: NOW, pieces: [piece],
      ...(closed ? { closed: true } : {}) });
  const seed = async () => {
    await records.put(ORDERS, "demo-bakery/o1", { profileId: "p1",
      platforms: ["instagram"], campaign: false,
      periodStart: "2026-12-01", periodDays: 30, contentOrder: "s1" });
    await records.put("social-form", "demo-bakery/s1", { platforms: [
      { platform: "instagram", handle: "" }] });
    await social();
  };
  const run = async (p: Awaited<ReturnType<typeof schedulePorts>>,
    i: number, attempts = 1) => postHandler(e, p, () => NOW).run({
    client: "demo-bakery", payload: units[i]!.payload, attempts } as Unit &
    never, {} as never);
  const giveUp = (p: Awaited<ReturnType<typeof schedulePorts>>,
    i: number) => postHandler(e, p, () => NOW).gaveUp!({
    client: "demo-bakery", payload: units[i]!.payload } as never,
  "lease-lost");
  return { records, fake, units, d, e, seed, social, run, giveUp,
    hook: (f: typeof onEnqueue) => { onEnqueue = f; },
    msgs: async () => (await queuedMessages(records, "demo-bakery"))
      .map((m) => m.key),
    state: () => records.get<{ attempts: Record<string, number>;
      sent: Record<string, unknown> }>("schedule-order",
      "demo-bakery/o1") };
}

async function started(o: Parameters<typeof rig>[0] = {}) {
  const t = rig(o);
  await t.seed();
  const p = await schedulePorts(t.d);
  const tick = () => scheduleOrderJobs(t.e, p, "demo-bakery", NOW);
  return { ...t, p, tick };
}

describe("publishing an approved post", () => {
  it("a worker quicker than the tick finds the approval saved",
    async () => {
      const t = await started();
      let out: unknown;
      t.hook(async () => { out = await t.run(t.p, 0); });
      await t.tick();
      expect(out).toMatchObject({ ok: true });
      expect(t.fake.posts.size).toBe(1);
    });

  it("nothing goes live for an order closed after the post was queued",
    async () => {
      const t = await started();
      await t.tick();
      await t.social(true);
      expect(await t.run(t.p, 0)).toMatchObject({ ok: false,
        retryable: false });
      expect(t.fake.posts.size).toBe(0);
    });

  it("a send that keeps failing is tried again, then the order knows",
    async () => {
      const t = await started({ post: "down" });
      await t.tick();
      expect(await t.run(t.p, 0, 1)).toMatchObject({ ok: false,
        retryable: true });
      await t.tick();
      expect((await t.state())!.attempts["a"]).toBeUndefined();
      await t.run(t.p, 0, 3);
      await t.giveUp(t.p, 0);
      await t.tick();
      expect((await t.state())!.attempts["a"]).toBe(1);
      expect(t.units).toHaveLength(2);
      expect((await t.msgs()).join()).toContain("held/a/1");
    });

  it("a refused post keeps its reasons when the queue ends it",
    async () => {
      const t = await started({ post: "refuse" });
      await t.tick();
      await t.run(t.p, 0);
      await t.giveUp(t.p, 0);
      expect(await t.records.get("schedule-post", "demo-bakery/o1/a"))
        .toMatchObject({ reasons: ["zernio-refused"] });
    });

  it("one refusal is counted once, however many ticks pass", async () => {
    const t = await started({ post: "refuse" });
    await t.tick();
    await t.run(t.p, 0);
    await t.tick();
    await t.tick();
    await t.tick();
    expect((await t.state())!.attempts["a"]).toBe(1);
  });

  it("retries once, then hands the post to the client", async () => {
    const t = await started({ post: "refuse" });
    let ran = await t.tick();
    for (let i = 0; i < 6; i++) {
      if (t.units[i]) await t.run(t.p, i);
      ran = await t.tick();
    }
    expect(t.units).toHaveLength(2);
    expect((await t.msgs()).filter((k) => k.includes("held/a/")))
      .toHaveLength(1);
    expect((await t.msgs()).filter((k) => k.includes("yourself/a")))
      .toHaveLength(1);
    expect(ran[0]).toMatchObject({ state: "gave-up" });
  });

  it("failures that are not in a row never add up to giving up",
    async () => {
      const t = await started();
      let n = 0;
      const accounts = t.p.zernio.accounts;
      t.p.zernio.accounts = async (id) => {
        if (++n % 2) throw new Error("blip");
        return accounts(id);
      };
      const states: string[] = [];
      for (let i = 0; i < 6; i++) states.push((await t.tick())[0]!.state);
      expect(states).not.toContain("gave-up");
    });
});

describe("the period's report", () => {
  it("is still sent when the first message fails", async () => {
    const t = rig();
    let fail = true;
    const put = t.records.put;
    t.records.put = async (c, k, v) => {
      if (c === "client-message" && fail) {
        fail = false; throw new Error("mail is down"); }
      return put(c, k, v);
    };
    const s = { baseline: { reach: 1, engagements: 1, posts: 1,
      clicks: 0 }, reports: [] as string[], linked: [] };
    const run = () => report({ e: t.e, client: "demo-bakery", order: "o1",
      at: NOW, s, cfg: { periodStart: "2026-12-01", periodDays: 7,
        profileId: "p1" }, p: { zernio: { totals: async () => ({
        reach: 2, engagements: 1, posts: 1, clicks: 0 }) } } } as never);
    await run().catch(() => undefined);
    await run();
    expect((await t.msgs()).join()).toContain("report/2026-12-01");
  });
});
