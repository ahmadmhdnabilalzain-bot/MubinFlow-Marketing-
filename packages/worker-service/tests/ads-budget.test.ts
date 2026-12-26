// The client's budget is compared with what is set on every pass, on a
// campaign the flow's own ticks launched: a lower one is told at once on
// one row, nothing of ours raises or relaunches, and only a declared done
// or an agreeing budget ends it.
import type { MarketingAlarmReply } from "@payroll/contract";
import { marketingAnswerAlarm } from "@payroll/marketing/marketing";
import { describe, expect, it } from "vitest";
import { adsCloseJobs } from "../src/ads-close";
import { running } from "./ads-decisions-kit";
import { at, C, FORM, ORDER, own, rig, START } from "./ads-kit";

/** A meta campaign of AED 400 a day, running since hour 4. */
async function live() {
  const r = await running(["meta"]);
  let h = 4;
  const tick = async (hours = 1) => r.tick(at(h += hours));
  // the kit's form is shared: each change is a copy of its own
  const budget = (share: number) => {
    r.st.form = { ...r.st.form!, adBudget: { ...r.st.form!.adBudget,
      monthlyAed: Math.round(12001 * share) } };
  };
  const store = r.e.host.ports.store;
  const rows = async () => {
    const l = await store.list(C, "alarm");
    return (l.ok ? l.records.map((x) => x.record) : [])
      .filter((a) => a.subject.startsWith("ads budget"));
  };
  const open = async () => (await rows()).filter((a) =>
    !a.closedAt && !a.answer);
  const answer = async (reply?: MarketingAlarmReply) => {
    const [a] = await open();
    expect(await marketingAnswerAlarm(store, C, a!.kind, a!.subject, at(h),
      "account-manager", { kind: "action", words: "I have seen to it.",
        ...reply && { reply } })).toEqual({ ok: true });
  };
  const state = async () => (await r.records.get<{ step: string }>(
    "ads-order", `${C}/${ORDER}`))!;
  const starts = () => r.log.filter((x) => x.startsWith("start:")).length;
  return { ...r, tick, budget, rows, open, answer, state, starts };
}

describe("a lower budget on a running campaign", () => {
  it("is told at the next pass, with both sums and what to do",
    async () => {
      const t = await live();
      expect((await t.state()).step).toBe("running");
      t.budget(0.5);
      await t.tick();
      const [row] = await t.open();
      expect(row!.figures).toContain("up to AED 400 a day");
      expect(row!.figures).toContain("AED 200: lower or pause it");
      const starts = t.starts();
      for (let n = 0; n < 72; n += 1) await t.tick();
      expect(await t.rows()).toHaveLength(1);
      expect(t.starts()).toBe(starts);
    });
  it("free words end nothing; a day later it is open again", async () => {
    const t = await live();
    t.budget(0.5);
    await t.tick();
    await t.answer();
    await t.tick();
    expect(await t.open()).toEqual([]);
    await t.tick(25);
    expect(await t.open()).toHaveLength(1);
  });
  it.each([200, 0])("ends on a declared done at AED %i", async (aed) => {
    const t = await live();
    t.budget(0.5);
    await t.tick();
    await t.answer({ do: "done", dailyAed: aed });
    for (let n = 0; n < 5; n += 1) await t.tick(20);
    expect(await t.open()).toEqual([]);
  });
  it("is told anew for a still lower one after each answer", async () => {
    const t = await live();
    for (const [share, aed] of [[0.75, 300], [0.5, 200], [0.25, 100]]) {
      t.budget(share!);
      await t.tick();
      const [row] = await t.open();
      expect(row!.figures).toContain(`asked for AED ${aed}:`);
      await t.answer({ do: "done", dailyAed: aed! });
      await t.tick();
      expect(await t.open()).toEqual([]);
    }
  });
});

describe("a raised budget on a running campaign", () => {
  it("is one row with the new figure, closed when undone", async () => {
    const t = await live();
    t.budget(1.5);
    await t.tick();
    t.budget(2);
    await t.tick();
    const [row] = await t.open();
    expect(await t.rows()).toHaveLength(1);
    expect(row!.figures).toContain("agreed higher sum, not set yet");
    expect(row!.figures).toContain("AED 800 a day asked");
    expect(row!.figures).toContain("raise it on the platform yourself");
    t.budget(1);
    await t.tick();
    expect(await t.open()).toEqual([]);
    t.budget(2);
    await t.tick();
    expect(await t.open()).toHaveLength(1);
  });
  it("declined with words stays declined", async () => {
    const t = await live();
    t.budget(2);
    await t.tick();
    await t.answer();
    await t.tick(100);
    expect(await t.open()).toEqual([]);
  });
});

/** Both platforms approved and the money taken; tiktok's start fails
 * until `up`, so the order stays at the launch step. */
async function halfStarted() {
  const form = { ...FORM, platforms: (["meta", "tiktok"] as const).map(
    (platform) => ({ platform, adAccount: null })) };
  const r = rig({ form, writes: ["meta", "tiktok"] });
  const t = { down: true, tries: 0 };
  r.ports.writers.tiktok!.start = async () => {
    t.tries += 1;
    if (t.down) throw new Error("the platform is down");
  };
  r.st.linked = [own("meta"), own("tiktok")];
  await r.pay();
  await r.tick(START);
  for (const x of ["meta", "tiktok"]) {
    r.act({ kind: "approve-creative", creative: `cr-${x}` });
  }
  await r.tick(at(1));
  const s = (await r.records.get<{ plan: { totalAed: number } }>(
    "ads-order", `${C}/${ORDER}`))!;
  r.act({ kind: "approve-money", plan: `${ORDER}-plan1`,
    totalAed: s.plan.totalAed, at: at(3) });
  await r.tick(at(4));
  const budget = (monthlyAed: number) => {
    r.st.form = { ...form, adBudget: { ...form.adBudget, monthlyAed } };
  };
  const open = async () => {
    const l = await r.e.host.ports.store.list(C, "alarm");
    return (l.ok ? l.records.map((x) => x.record) : []).filter((a) =>
      a.subject.startsWith("ads budget") && !a.closedAt && !a.answer);
  };
  const step = async () => (await r.records.get<{ step: string }>(
    "ads-order", `${C}/${ORDER}`))!.step;
  return { ...r, t, budget, open, step };
}

describe("a half-started order under a lower budget", () => {
  it("starts nothing more while the row is open", async () => {
    const r = await halfStarted();
    const before = r.t.tries;
    expect(before).toBeGreaterThan(0);
    r.budget(6000);
    r.t.down = false;
    for (let h = 30; h < 100; h += 10) await r.tick(at(h));
    expect(r.t.tries).toBe(before);
  });
  it("closes its row when the budget is restored, and then starts",
    async () => {
      const r = await halfStarted();
      r.budget(6000);
      await r.tick(at(30));
      expect((await r.open()).length).toBeGreaterThan(0);
      r.budget(FORM.adBudget.monthlyAed);
      r.t.down = false;
      for (let h = 31; h < 36; h += 1) await r.tick(at(h));
      expect(await r.step()).toBe("running");
      expect(await r.open()).toEqual([]);
    });
});

describe("a closed order whose pause fails", () => {
  it("leaves an open matter and is paused at a later pass", async () => {
    const r = await running(["meta"]);
    const pause = r.ports.run.pause;
    let down = true;
    r.ports.run.pause = async (...a) => {
      if (down) throw new Error("the platform did not answer");
      return pause(...a);
    };
    await r.close();
    const matters = async () => (await r.records.list<{ status: string;
      kind: string }>("senior-queue")).map((x) => x.value)
      .filter((m) => m.kind === "ads-held" && m.status === "open");
    const first = await adsCloseJobs(r.e, r.ports, C, at(48));
    expect(first[0]!.state).toBe("retrying");
    expect(await matters()).toHaveLength(1);
    down = false;
    await adsCloseJobs(r.e, r.ports, C, at(49));
    expect(r.paused()).toHaveLength(1);
    expect(await matters()).toEqual([]);
  });
});
