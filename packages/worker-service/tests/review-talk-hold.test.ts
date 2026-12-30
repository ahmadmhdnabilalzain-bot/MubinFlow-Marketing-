// No order is delivered while a talk between agents is not confirmed, by
// any order road: each is walked to its delivery with one talk open.
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { logoJobs, logoOrderPorts, type LogoMakers }
  from "../src/logo-ports";
import type { LogoEvent } from "../src/logo-order";
import { orderJobs } from "../src/website-order";
import { memoryRecords } from "../src/records";
import { SERVICE_DEFAULTS } from "../src/settings";
import { queuedMessages } from "../src/client-messages";
import type { JobPorts, OrderState } from "../src/types";
import { openTalk } from "./open-talk";
import {
  recordClientAct, recordClientStep, searchJobs, startSearchOrder,
} from "../src/search-jobs";
import type { SearchOrder } from "../src/search-order";
import { gateApprover, searchRules } from "../src/search-adapters";
import { readFileSync } from "node:fs";
import { act, rig as socialRig, stub } from "./social-order-kit";
import { piece, rig as scheduleRig } from "./schedule-kit";
import { at, C, ORDER, own, rig as adsRig, START } from "./ads-kit";

const T = "2026-12-20T06:00:00Z";
const jobEnv = (ports: JobPorts) => ({ records: memoryRecords(),
  settings: SERVICE_DEFAULTS, owner: "t", ports,
  host: { run: {}, ports: { notify: { put: async () => ({ ok: true }) },
    store: { get: async () => ({ ok: false }),
      list: async () => ({ ok: true, records: [] }),
      acquireRunLease: async () => ({ ok: true }),
      renewRunLease: async () => ({ ok: true }),
      releaseRunLease: async () => ({ ok: true }) } } } });
const row = (id: string) => JOBS.find((j) => j.id === id)!;

describe("an open talk stops delivery", () => {
  it("logo: the files are not delivered, then are", async () => {
    const events: LogoEvent[] = [{ kind: "intake" },
      { kind: "brief-confirmed" }, { kind: "paid" },
      { kind: "routes", set: 1, routes: 5, at: T },
      { kind: "picked", concept: "c1", at: "2026-12-20T05:00:00Z" },
      { kind: "kit", languages: ["en"] }, { kind: "kit-gates" },
      { kind: "approved" }, { kind: "accepted", at: T }];
    const ran: string[] = [];
    const ports = logoOrderPorts({ orders: async () => ["L1"],
      list: async () => [...events],
      add: async (_c, _o, x) => { events.push(x); } },
    { brief: async () => ({ ok: true }),
      deliver: async () => { ran.push("delivery"); return { ok: true }; },
      maySpend: async () => ({ ok: true }) } as never as LogoMakers,
    () => T);
    const e = jobEnv({ logoOrders: ports } as JobPorts);
    const talk = openTalk(e, "cafe");
    const tick = () => logoJobs(e as never, row("logo-order"), "cafe", T,
      "Asia/Dubai");
    const held = await tick();
    expect(ran).toEqual([]);
    expect(held.at(-1)).toMatchObject({ state: "held" });
    expect(held.at(-1)!.why).toContain("talk-1");
    talk.settle();
    await tick();
    expect(ran).toEqual(["delivery"]);
  });

  it("website: the order is not said to be finished", async () => {
    const e = jobEnv({ websiteOrders: { orders: async () => ["o1"],
      state: async (): Promise<OrderState> => ({ step: "done",
        done: true }),
      maySpend: async () => ({ ok: true }),
      run: async () => ({ ok: true }) } } as never as JobPorts);
    const talk = openTalk(e, "cafe");
    const tick = () => orderJobs(e as never, row("website-order"), "cafe",
      T, "Asia/Dubai");
    const mail = async () => (await queuedMessages(e.records, "cafe"))
      .map((m) => m.key);
    expect((await tick()).at(-1)).toMatchObject({ state: "held" });
    expect(await mail()).toEqual([]);
    expect(await e.records.get("website-order", "cafe/o1"))
      .toBeUndefined();
    talk.settle();
    await tick();
    expect(await mail()).toContain("order/o1/done");
  });

  it("social: nothing is delivered, then it is", async () => {
    const s = stub();
    const r = socialRig(s);
    const talk = openTalk(r.e, "demo-bakery");
    await r.tick();
    for (const id of ["p1", "p2", "p3"]) {
      act(s, { kind: "approve", piece: id });
    }
    const held = await r.tick();
    await r.tick();
    expect(s.calls.deliver).toBe(0);
    expect((await r.state())!.done).toBeUndefined();
    expect(held.at(-1)).toMatchObject({ state: "held" });
    talk.settle();
    await r.tick();
    expect(s.calls.deliver).toBe(1);
  });

  const signed = piece({ approval: { how: "client-signed-in",
    at: "2026-12-20T09:00:00Z", fingerprint: "f1" } });
  const NOW = "2026-12-21T06:00:00Z";

  it("schedule: no post is queued, then one is", async () => {
    const r = scheduleRig({ pieces: [signed] });
    const talk = openTalk(r.e, "demo-bakery");
    await r.tick(NOW);
    expect(r.queue).toHaveLength(0);
    talk.settle();
    await r.tick(NOW);
    expect(r.queue).toHaveLength(1);
  });

  it("schedule: a queued post is not sent, and stays to be tried",
    async () => {
      const r = scheduleRig({ pieces: [signed] });
      await r.tick(NOW);
      const talk = openTalk(r.e, "demo-bakery");
      await expect(r.drain(NOW)).rejects.toThrow(/talk-not-confirmed/);
      expect(r.fake.posts.size).toBe(0);
      await r.tick(NOW);
      expect(r.queue).toHaveLength(0);
      talk.settle();
      await r.tick(NOW);
      expect(await r.drain(NOW)).toEqual(["posted"]);
    });

  it("schedule: no paid campaign is started, then it is", async () => {
    const r = scheduleRig({ pieces: [signed] });
    await r.tick(NOW);
    await r.drain(NOW);
    await r.tick(NOW);
    r.state.approval = { campaignId: "c1", adAccountId: "ad1",
      dailyAed: 50, totalAed: 200, by: "Mariam", at: NOW,
      how: "client-signed-in" };
    const talk = openTalk(r.e, "demo-bakery");
    expect((await r.tick(NOW))[0]).toMatchObject({ state: "held" });
    expect(r.fake.campaigns.size).toBe(0);
    talk.settle();
    await r.tick(NOW);
    expect(r.fake.campaigns.size).toBe(1);
  });

  it("ads: no campaign is started, then both are", async () => {
    const r = adsRig();
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(START);
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    r.act({ kind: "approve-creative", creative: "cr-tiktok" });
    await r.tick(at(1));
    const s = await r.records.get<{ plan: { id: string;
      totalAed: number } }>("ads-order", `${C}/${ORDER}`);
    r.act({ kind: "approve-money", plan: s!.plan.id,
      totalAed: s!.plan.totalAed, at: at(2) });
    // opened once the money is in: the start itself asks
    const talk = openTalk(r.e, C);
    const held = await r.tick(at(3));
    expect(r.log.filter((l) => l.startsWith("start:"))).toEqual([]);
    expect(held[0]).toMatchObject({ slot: "launch", state: "held" });
    talk.settle();
    await r.tick(at(4));
    expect(r.log.filter((l) => l.startsWith("start:"))).toHaveLength(2);
  });

  it("ads: nothing is shown, built or asked while one is open",
    async () => {
      const r = adsRig();
      const talk = openTalk(r.e, C);
      await r.pay();
      r.st.linked = [own("meta"), own("tiktok")];
      const held = await r.tick(START);
      expect(held[0]).toMatchObject({ slot: "creatives",
        state: "held" });
      expect(r.st.shows).toBe(0);
      expect(r.log).toEqual(["linked"]);
      talk.settle();
      await r.tick(at(1));
      expect(r.st.shows).toBe(1);
    });

  it("search: nothing is handed over, then it is", async () => {
    const rules = searchRules(JSON.parse(readFileSync(new URL(
      "../../../org/approvals.json", import.meta.url), "utf8")));
    const found = [{ id: "title-missing", level: "high", count: 1,
      owner: "seo-specialist",
      evidence: [{ url: "https://x.example/" }] }];
    const e = jobEnv({ searchOrders: { rules, approve: gateApprover(),
      audit: async (step: string) =>
        step === "audit-onpage" ? found : [],
      store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip" } } as never);
    const tick = () => searchJobs(e as never, row("search-order"), "c1", T);
    const done = async () => (await e.records.get<SearchOrder>(
      "search-order", "c1/S1"))!.done;
    await startSearchOrder(e.records, "c1", "S1", "https://x.example/",
      false, undefined, ["en", "ar"]);
    for (const [s, p] of [["brief"], ["readback", "yes"],
      ["payment", "evt"]] as const) {
      await recordClientStep(e.records, "c1", "S1", s, p);
    }
    await tick();
    await recordClientAct(e as never, "c1", "S1", T, { kind: "approve" });
    const talk = openTalk(e, "c1");
    const held = await tick();
    await tick();
    await tick();
    expect(await done()).not.toContain("handover");
    expect(held.at(-1)).toMatchObject({ state: "held" });
    talk.settle();
    await tick();
    expect(await done()).toContain("handover");
  });
});

describe("an intake talk of another order", () => {
  const run = async (of: string) => {
    const e = jobEnv({ websiteOrders: { orders: async () => ["o1"],
      state: async (): Promise<OrderState> => ({ step: "done",
        done: true }),
      maySpend: async () => ({ ok: true }),
      run: async () => ({ ok: true }) } } as never as JobPorts);
    openTalk(e, "cafe", of);
    return (await orderJobs(e as never, row("website-order"), "cafe", T,
      "Asia/Dubai")).at(-1);
  };
  it("lets this order be delivered", async () => {
    expect(await run("o2")).not.toMatchObject({ state: "held" });
  });
  it("and holds its own", async () => {
    expect(await run("o1")).toMatchObject({ state: "held" });
  });
});
