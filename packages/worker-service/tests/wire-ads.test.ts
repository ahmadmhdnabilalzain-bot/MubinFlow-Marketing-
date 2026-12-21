// W-WIRE-ADS (worker-service side): the figures message, the job rows,
// the report's window, a stranger's ad account, the replies step's
// unread inboxes and the act rows. Recorded doors only (4uo): no
// platform, no account, nobody is contacted.
import { describe, expect, it, vi } from "vitest";
import { marketingClientArabicLines } from "@payroll/contract";
import * as pkg from "../src/index";
import { ADS_JOBS } from "../src/ads-jobs";
import { JOBS } from "../src/jobs-table";
import { adsFiguresJobs } from "../src/ads-figures";
import { adsPreviewOver, recordAdsAct } from "../src/ads-preview";
import { adsReportJobs, REPORT } from "../src/ads-report";
import { runReplies } from "../src/ads-replies";
import { memoryRecords } from "../src/records";
import type { AdsAct, AdsRepliesPort } from "../src/ads-ports";
import { plainProblems } from "../src/client-messages";
import { at, C, ORDER, rig, START } from "./ads-kit";
import { day, running } from "./ads-decisions-kit";

const KEY = `${C}/${ORDER}`;
const figures = async (r: Awaited<ReturnType<typeof running>>,
  when: string) => adsFiguresJobs(r.e, r.ports, C, when);
const told = async (r: Awaited<ReturnType<typeof running>>) =>
  (await r.msgs()).filter((m) => /spent AED|in the last/.test(m.en));

describe("WLA-02: the preflight maker is exported", () => {
  it("is on the package's entry, with the advice reader", () => {
    expect(typeof pkg.preflightMaker).toBe("function");
    expect(typeof pkg.adviceFor).toBe("function");
  });
});

describe("WLA-03: the client's figures", () => {
  it("tells nothing before 72 hours after the start", async () => {
    const r = await running();
    r.t.spend = () => 40;
    await r.run(at(60));
    expect(await figures(r, at(60))).toEqual([]);
    expect(await told(r)).toEqual([]);
  });

  it("tells the stored spend once at 72 hours, in plain words",
    async () => {
      const r = await running();
      r.t.spend = () => 40;
      await r.run(at(77));
      const ran = await figures(r, at(77));
      expect(ran).toEqual([{ job: `ads-figures:${ORDER}`, slot: "0",
        state: "done" }]);
      const m = await told(r);
      expect(m).toHaveLength(1);
      // four Gulf days read, two platforms, AED 40 each day
      expect(m[0]!.en).toContain("AED 320 of the AED 12000 you approved");
      expect(m[0]!.en).toContain("(2%)");
      expect(plainProblems(m[0]!.en)).toEqual([]);
      expect(m[0]!.en).not.toMatch(/fee|price|because of|thanks to/i);
      expect(m[0]!.ar.length).toBeGreaterThan(0);
      expect(await figures(r, at(80))).toEqual([]);
      expect(await told(r)).toHaveLength(1);
    });

  it("then once a week, saying what the last seven days spent",
    async () => {
      const r = await running();
      r.t.spend = () => 40;
      await r.run(at(77));
      await figures(r, at(77));
      await r.run(at(200));
      expect(await figures(r, at(200))).toEqual([]);
      await r.run(at(250));
      const ran = await figures(r, at(250));
      expect(ran[0]).toMatchObject({ slot: "1", state: "done" });
      const m = await told(r);
      expect(m).toHaveLength(2);
      expect(m[1]!.en).toContain("AED 560 spent in the last 7 days");
      expect(await figures(r, at(251))).toEqual([]);
    });

  it("waits, and says nothing, while no spend has been read",
    async () => {
      const r = await running();
      const ran = await figures(r, at(80));
      expect(ran).toEqual([{ job: `ads-figures:${ORDER}`, slot: "0",
        state: "waiting-time" }]);
      expect(await told(r)).toEqual([]);
    });

  it("keeps its words in the client Arabic store, both languages",
    () => {
      const lines = marketingClientArabicLines("ads");
      expect(lines.map((l) => l.id.replace(/^client\./, "")).sort())
        .toEqual(["ads.figures.first",
        "ads.figures.week"]);
      for (const l of lines) {
        expect(l.ar).toMatch(/[\u0600-\u06FF]/);
        expect(l.en).toMatch(/[A-Za-z]/);
      }
    });

  it("has a row in the jobs table and a runner for each ads job", () => {
    for (const id of ["ads-figures", "ads-listen", "ads-commerce",
      "ads-crisis"]) {
      expect(JOBS.some((j) => j.id === id && j.every === "order"), id)
        .toBe(true);
      expect(typeof ADS_JOBS[id], id).toBe("function");
    }
  });

  it("runs the listening, catalogue and crisis jobs only with their doors",
    async () => {
      const r = await running();
      const row = JOBS.find((j) => j.id === "ads-crisis")!;
      const e = r.e as unknown as { ports: Record<string, unknown> };
      e.ports = { adsOrders: r.ports };
      expect(await ADS_JOBS["ads-crisis"]!(r.e, row, C, at(10))).toEqual([]);
      const baseline = vi.fn(async () => undefined);
      e.ports = { adsOrders: r.ports,
        adsCrisis: { baseline, lifts: async () => [] } };
      const ran = await ADS_JOBS["ads-crisis"]!(r.e, row, C, at(10));
      expect(baseline).toHaveBeenCalled();
      expect(ran[0]).toMatchObject({ job: `ads-crisis:${ORDER}` });
      const setup = vi.fn(async () => { throw new Error("none"); });
      e.ports = { adsOrders: r.ports, adsListen: { setup,
        door: { read: async () => [] }, label: async () => "neutral" } };
      await ADS_JOBS["ads-listen"]!(r.e, JOBS.find((j) =>
        j.id === "ads-listen")!, C, day(8));
      expect(setup).toHaveBeenCalled();
    });
});

describe("WLA-04: the report's window is the plan's own", () => {
  it("starts on the plan's first day and runs the plan's days",
    async () => {
      const r = await running();
      const s = (await r.records.get<{ plan: { startDate: string;
        platforms: { days: number }[] } }>("ads-order", KEY))!;
      s.plan.platforms.forEach((p) => { p.days = 20; });
      await r.records.put("ads-order", KEY, s);
      const asked: string[] = [];
      r.ports.run.totals = async (_c, _o, x, from, to) => {
        asked.push(`${x} ${from} ${to}`);
        return { spendAed: 10, reach: 1, clicks: 1, results: 1 };
      };
      // the order's period (ads-kit) is 2026-12-01 for 30 days: due
      // 31 December; the plan begins 2 December for 20 days: due 22 Dec
      const early = await adsReportJobs(r.e, r.ports, C,
        "2026-12-23T05:00:00.000Z");
      expect(early[0]).toMatchObject({ slot: s.plan.startDate,
        state: "done" });
      expect(asked).toContain(`meta ${s.plan.startDate} 2026-12-21`);
      expect(asked.some((a) => a.includes("2026-12-30"))).toBe(false);
      const rep = (await r.records.get<{ from: string; to: string }>(
        REPORT, KEY))!;
      expect([rep.from, rep.to]).toEqual([s.plan.startDate, "2026-12-21"]);
    });
});

describe("WLA-07: a stranger's ad account", () => {
  it("is told to the client at the first refusal, once", async () => {
    const r = rig();
    await r.pay();
    r.st.linked = [{ platform: "meta", accountId: "x", username: "other",
      owned: false }];
    const first = await r.tick(START);
    expect(first[0]).toMatchObject({ state: "retrying" });
    const said = (await r.msgs()).filter((m) => m.en.includes("not one of "
      + "your own"));
    expect(said).toHaveLength(1);
    expect(said[0]!.en).toContain("Facebook and Instagram");
    expect(plainProblems(said[0]!.en)).toEqual([]);
    await r.tick(at(1));
    expect((await r.msgs()).filter((m) => m.en.includes("not one of "
      + "your own"))).toHaveLength(1);
  });
});

describe("the replies step: inboxes that could not be read", () => {
  it("returns the platforms whose inbox failed", async () => {
    const port: AdsRepliesPort = {
      inbox: async (_c, _o, x) => {
        if (x === "tiktok") throw new Error("down");
        return [];
      },
      send: async () => ({ ok: true }),
      draft: async () => ({ text: "x" }) };
    const run = await runReplies(port, memoryRecords(), C, ORDER,
      ["meta", "tiktok"], START);
    expect(run.unread).toEqual(["tiktok"]);
    const ok = await runReplies({ ...port, inbox: async () => [] },
      memoryRecords(), C, ORDER, ["meta", "tiktok"], START);
    expect(ok.unread).toBeUndefined();
  });
});

describe("the client's acts, written by more than one process", () => {
  const act = (id: string): AdsAct => ({ id, at: START, by: "Sara",
    signedInAs: C, kind: "approve-creative", creative: "cr-meta" });

  it("loses none when two processes write at once", async () => {
    const store = memoryRecords();
    const turn = () => new Promise<void>((done) => setTimeout(done, 5));
    // a shared database answers after a turn, as a network one does
    const slow = { ...store,
      get: async <T>(c: string, k: string) => { await turn();
        return store.get<T>(c, k); },
      put: async (c: string, k: string, v: unknown) => { await turn();
        return store.put(c, k, v); } };
    vi.resetModules();
    const one = await import("../src/ads-preview");
    vi.resetModules();
    const two = await import("../src/ads-preview");
    await Promise.all([one.recordAdsAct(slow, C, ORDER, act("a1")),
      two.recordAdsAct(slow, C, ORDER, act("a2"))]);
    const e = { records: store, host: {} as never };
    const seen = await adsPreviewOver(e).acts(C, ORDER);
    expect(seen.map((a) => a.id).sort()).toEqual(["a1", "a2"]);
  });

  it("keeps the same act, written twice, as one", async () => {
    const store = memoryRecords();
    await recordAdsAct(store, C, ORDER, act("a1"));
    await recordAdsAct(store, C, ORDER, act("a1"));
    const seen = await adsPreviewOver({ records: store,
      host: {} as never }).acts(C, ORDER);
    expect(seen).toHaveLength(1);
  });

  it("still reads acts kept before as one list", async () => {
    const store = memoryRecords();
    await store.put("ads-act", KEY, [act("old")]);
    await recordAdsAct(store, C, ORDER, act("new"));
    const seen = await adsPreviewOver({ records: store,
      host: {} as never }).acts(C, ORDER);
    expect(seen.map((a) => a.id).sort()).toEqual(["new", "old"]);
  });
});
