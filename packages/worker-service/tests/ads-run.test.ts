// The ads order's daily run (LEDGER 4un, 4rw): it reads the spend of each
// started campaign, warns the client at 80 per cent of the approved total,
// pauses at it by itself, changes nothing but a pause, and never touches
// what it did not start. The platform doors are recorded stand-ins (4uo).
import { describe, expect, it } from "vitest";
import type { MarketingAdsForm } from "@payroll/contract";
import type { AdsPlatform } from "../src/ads-ports";
import { adsRunJobs, RUN, type RunState } from "../src/ads-run";
import { at, C, FORM, ORDER, own, rig, START } from "./ads-kit";

const PLAN = `${ORDER}-plan1`;
const D1 = "2026-12-01";
type Spend = (x: AdsPlatform, day: string) => number;

/** The order paid, linked, approved, built paused and started (Gulf day
 * 1 December); the run door logs every call and answers from `t`. */
async function running(platforms: AdsPlatform[] = ["meta", "tiktok"]) {
  const form: MarketingAdsForm = { ...FORM, platforms: platforms.map((p) =>
    ({ platform: p, adAccount: null })) };
  const r = rig({ form, writes: platforms });
  const calls: string[] = [];
  const t = { spend: (() => 0) as Spend, fail: new Set<AdsPlatform>(),
    ins: null as null | ((x: AdsPlatform, d: string) => { clicks: number;
      impressions: number }) };
  r.ports.run = {
    spend: async (_c, _o, x, campaign, d) => {
      calls.push(`spend:${x}:${campaign}:${d}`);
      if (t.fail.has(x)) throw new Error("the platform did not answer");
      return { spentAed: t.spend(x, d), results: 0 };
    },
    insights: async (_c, _o, x, _k, d) => {
      if (!t.ins) throw new Error("no insights");
      return t.ins(x, d);
    },
    pause: async (_c, _o, x, k) => { calls.push(`pause:${x}:${k}`); },
    totals: async () => ({ spendAed: 0, reach: 0, clicks: 0, results: 0 }) };
  await r.pay();
  r.st.linked = platforms.map(own);
  await r.tick(START);
  for (const x of platforms) r.act({ kind: "approve-creative",
    creative: `cr-${x}` });
  await r.tick(at(1));
  const s = (await r.records.get<{ plan: { totalAed: number } }>(
    "ads-order", `${C}/${ORDER}`))!;
  r.act({ kind: "approve-money", plan: PLAN, totalAed: s.plan.totalAed,
    at: at(3) });
  await r.tick(at(4));
  const run = (when: string, force = true) =>
    adsRunJobs(r.e, r.ports, C, when, force);
  const paused = () => calls.filter((l) => l.startsWith("pause:"));
  const rs = () => r.records.get<RunState>(RUN, `${C}/${ORDER}`);
  return { ...r, calls, t, run, paused, rs, total: s.plan.totalAed };
}
const day = (n: number) => at(24 * n);
const only = (...xs: AdsPlatform[]) => (x: AdsPlatform) => xs.includes(x);

describe("the daily read", () => {
  it("reads what each started campaign spent, for each Gulf day", async () => {
    const r = await running();
    r.t.spend = () => 40;
    const ran = await r.run(day(2));
    expect(ran).toEqual([{ job: `ads-run:${ORDER}`, slot: "2026-12-03",
      state: "done" }]);
    const reads = r.calls.filter((l) => l.startsWith("spend:meta"));
    expect(reads.map((l) => l.split(":")[3])).toEqual(
      [D1, "2026-12-02", "2026-12-03"]);
    expect((await r.rs())!.days.tiktok).toEqual({ [D1]: 40,
      "2026-12-02": 40, "2026-12-03": 40 });
  });
  it("reads nothing before the order is running or after it closes",
    async () => {
      const r = rig();
      await r.pay();
      expect(await adsRunJobs(r.e, r.ports, C, day(1), true)).toEqual([]);
      const s = await running();
      await s.records.put("ads-order-config", `${C}/${ORDER}`,
        { paid: true, paidAt: START, closed: true });
      s.calls.length = 0;
      expect(await s.run(day(2))).toEqual([]);
      expect(s.calls).toEqual([]);
    });
  it("reads at most every six hours inside one day, not when forced",
    async () => {
      const r = await running();
      expect(await r.run(day(1), false)).toHaveLength(1);
      r.calls.length = 0;
      expect(await r.run(at(24 + 2), false)).toEqual([]);
      expect(r.calls).toEqual([]);
      expect(await r.run(at(24 + 7), false)).toHaveLength(1);
      expect(await r.run(at(24 + 8))).toHaveLength(1);
    });
  it("a day older than yesterday is read once", async () => {
    const r = await running();
    await r.run(day(3));
    r.calls.length = 0;
    await r.run(day(4));
    const meta = r.calls.filter((l) => l.startsWith("spend:meta"))
      .map((l) => l.split(":")[3]);
    expect(meta).toEqual(["2026-12-04", "2026-12-05"]);
  });
});

describe("the warning and the pause at the approved total", () => {
  it("warns once at 80 per cent and pauses nothing", async () => {
    const r = await running();
    r.t.spend = (_x, d) => d === D1 ? 5200 : 0;
    await r.run(day(1)); await r.run(day(1));
    const warn = (await r.msgs()).filter((m) => m.en.includes("spent AED"));
    expect(warn).toHaveLength(1);
    expect(warn[0]!.en).toContain(`AED ${r.total} you approved`);
    expect(r.paused()).toEqual([]);
  });
  it("sends no warning below 80 per cent", async () => {
    const r = await running();
    r.t.spend = (_x, d) => d === D1 ? 4400 : 0;
    await r.run(day(1));
    expect((await r.msgs()).some((m) => m.en.includes("spent AED")))
      .toBe(false);
  });
  it("pauses a platform at its total, once, and tells the client",
    async () => {
      const r = await running();
      r.t.spend = (x, d) => x === "meta" && d === D1 ? 6000 : 0;
      await r.run(day(1)); await r.run(day(2));
      expect(r.paused()).toEqual(["pause:meta:meta-c1"]);
      const said = (await r.msgs()).filter((m) => m.en.includes("paused:"));
      expect(said).toHaveLength(1);
      expect(said[0]!.en).toContain("Nothing more is spent");
      expect(said[0]!.ar).toMatch(/توقفت/);
    });
  it("pauses every platform when the whole approved total is reached",
    async () => {
      const r = await running();
      r.t.spend = (x, d) => d !== D1 ? 0 : x === "meta" ? 6400 : 5600;
      await r.run(day(1));
      expect(r.paused().sort()).toEqual(["pause:meta:meta-c1",
        "pause:tiktok:tiktok-c1"]);
      expect(r.total).toBe(12000);
    });
  it("pauses at the total itself, not one dirham under it", async () => {
    const r = await running();
    r.t.spend = (x, d) => d !== D1 ? 0 : x === "meta" ? 6000 : 5999;
    await r.run(day(1));
    expect(r.paused()).toEqual(["pause:meta:meta-c1"]);
    r.t.spend = (x, d) => d !== D1 ? 0 : 6000;
    await r.run(day(1));
    expect(r.paused()).toContain("pause:tiktok:tiktok-c1");
  });
  it("a paused campaign is not read or paused again", async () => {
    const r = await running(["meta"]);
    r.t.spend = (_x, d) => d === D1 ? 12001 : 0;
    await r.run(day(1));
    r.calls.length = 0;
    expect(await r.run(day(2))).toEqual([{ job: `ads-run:${ORDER}`,
      slot: "2026-12-03", state: "done" }]);
    expect(r.calls).toEqual([]);
  });
});

describe("a platform that cannot hold a total", () => {
  it("is paused before one more day could pass the total", async () => {
    const r = await running(["meta", "pinterest"]);
    r.t.spend = (x) => x === "pinterest" ? 232 : 0;
    await r.run(day(23)); // 24 December: 24 days read, 5568 spent
    expect(r.paused()).toEqual([]);
    await r.run(day(24)); // 25 December: 5800 spent, 200 left, a day is 232
    expect(r.paused()).toEqual(["pause:pinterest:pinterest-c1"]);
    const said = (await r.msgs()).find((m) => m.en.includes("cannot hold"));
    expect(said?.en).toContain("Pinterest");
  });
  it("planted: a platform that holds its total is not stopped early",
    async () => {
      const r = await running(["meta", "tiktok"]);
      r.t.spend = () => 232;
      await r.run(day(24));
      expect(r.paused()).toEqual([]);
    });
});

describe("changes only inside the approved limits", () => {
  it("calls no door but spend and pause, and pauses only its own",
    async () => {
      const r = await running();
      r.t.spend = () => 900;
      await r.run(day(1));
      expect(r.calls.every((l) => /^(spend|pause):/.test(l))).toBe(true);
      expect(r.calls.filter((l) => l.startsWith("spend")).every((l) =>
        /^spend:(meta:meta-c1|tiktok:tiktok-c1):/.test(l))).toBe(true);
    });
  it("notes a day above the daily limit and raises nothing", async () => {
    const r = await running();
    r.t.spend = (x, d) => x === "meta" && d === D1 ? 280 : 0;
    await r.run(day(1));
    expect((await r.rs())!.over).toEqual([`meta ${D1}`]);
    expect(r.paused()).toEqual([]);
  });
  it("pauses when the approved days are over, spend below the total",
    async () => {
      const r = await running(["meta"]);
      r.t.spend = () => 10;
      await r.run(day(29)); // 30 December: the 30th day of the plan
      expect(r.paused()).toEqual([]);
      await r.run(day(30)); // 31 December: the 31st day
      expect(r.paused()).toEqual(["pause:meta:meta-c1"]);
      expect((await r.msgs()).some((m) => m.en.includes("finished their"
        + " 30 days"))).toBe(true);
    });
  it("a platform with no writer is never read or paused", async () => {
    const r = rig({ writes: ["meta"] });
    await r.pay(); r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(START);
    expect(await adsRunJobs(r.e, r.ports, C, day(1), true)).toEqual([]);
  });
});

describe("a figure that cannot be read", () => {
  it("is retried, and at the third failure the campaign is paused",
    async () => {
      const r = await running(["meta"]);
      r.t.fail.add("meta");
      expect((await r.run(day(1)))[0]!.state).toBe("retrying");
      expect((await r.run(day(1)))[0]!.state).toBe("retrying");
      expect(r.paused()).toEqual([]);
      expect((await r.run(day(1)))[0]!.state).toBe("gave-up");
      expect(r.paused()).toEqual(["pause:meta:meta-c1"]);
      expect((await r.msgs()).some((m) => m.en.includes("could not read")))
        .toBe(true);
    });
  it("a negative figure is a failed read, never a spend", async () => {
    const r = await running(["meta"]);
    r.t.spend = () => -5;
    expect((await r.run(day(1)))[0]!.state).toBe("retrying");
    expect((await r.rs())!.days.meta).toEqual({ [D1]: undefined });
  });
});

describe("the cost rule: the forecast's pause after the first days", () => {
  const dear = () => ({ clicks: 5, impressions: 4000 });
  it("pauses a platform after 3 days when each click costs more than "
    + "the range, and tells the client", async () => {
    const r = await running(["meta"]);
    r.t.spend = () => 40; r.t.ins = dear;
    await r.run(day(1));
    expect(r.paused()).toEqual([]);
    await r.run(day(2));
    expect(r.paused()).toEqual(["pause:meta:meta-c1"]);
    const rec = (await r.rs())!.paused.meta!;
    expect(rec.why).toBe("cost");
    expect(rec.detail).toContain("click");
    const said = (await r.msgs()).filter((m) => m.en.includes("each click"));
    expect(said).toHaveLength(1);
    expect(said[0]!.en).toContain("Nothing was deleted");
    await r.run(day(3));
    expect(r.paused()).toHaveLength(1);
  });
  it("does not pause a cost inside the range", async () => {
    const r = await running(["meta"]);
    r.t.spend = () => 40;
    r.t.ins = () => ({ clicks: 40, impressions: 9000 });
    await r.run(day(4));
    expect(r.paused()).toEqual([]);
  });
  it("does not run on a day whose figures could not be read", async () => {
    const r = await running(["meta"]);
    r.t.spend = () => 40;
    await r.run(day(4));
    expect(r.paused()).toEqual([]);
  });
});

describe("pauses are made together", () => {
  it("a slow pause on one platform does not hold another's", async () => {
    const r = await running(["meta", "tiktok"]);
    // each pause waits until the other has begun: made one after the
    // other, neither would ever end
    const began: string[] = [];
    let open!: () => void;
    const both = new Promise<void>((ok) => { open = ok; });
    r.ports.run = { ...r.ports.run, pause: async (_c, _o, x) => {
      began.push(x);
      if (began.length === 2) open();
      await Promise.race([both, new Promise((_, no) => setTimeout(() =>
        no(new Error("pauses were made one after the other")), 1500))]);
    } };
    r.t.spend = (_x, d) => d === D1 ? 6000 : 0;
    await r.run(day(1));
    expect(began.sort()).toEqual(["meta", "tiktok"]);
    const rs = (await r.rs())!;
    expect(Object.keys(rs.paused).sort()).toEqual(["meta", "tiktok"]);
  });
  it("one that fails does not keep the other from being paused",
    async () => {
      const r = await running(["meta", "tiktok"]);
      const was = r.ports.run.pause;
      r.ports.run = { ...r.ports.run, pause: async (c, o, x, k) => {
        if (x === "meta") throw new Error("the platform did not answer");
        return was(c, o, x, k);
      } };
      r.t.spend = (_x, d) => d === D1 ? 6000 : 0;
      await r.run(day(1));
      expect(r.paused()).toEqual(["pause:tiktok:tiktok-c1"]);
      expect((await r.rs())!.paused.meta).toBeUndefined();
    });
});
