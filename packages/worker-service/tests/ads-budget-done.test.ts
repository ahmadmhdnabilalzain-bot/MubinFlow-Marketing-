// A "done" on the budget row belongs to the figure agreed when it is
// given: it names that figure, only the person the row is with gives it,
// and what the campaign then spends is checked against it.
import { describe, expect, it } from "vitest";
import { marketingToolAlarm } from
  "../../marketing/src/marketing/services/toolhost-figures";
import { adsCloseJobs } from "../src/ads-close";
import { switches, want, settle } from "../src/ads-switch";
import { live } from "./ads-budget-kit";
import { day } from "./ads-decisions-kit";
import { C, ORDER } from "./ads-kit";

type T = Awaited<ReturnType<typeof live>>;
const figures = async (t: T) => (await t.open()).map((a) => a.figures);
const lowered = async () => {
  const t = await live();
  t.budget(0.5);
  await t.tick();
  return t;
};
const done = (dailyAed: number) => ({ do: "done", dailyAed });
/** The platform reports `aed` a day; read and compared for six days. */
async function spends(t: T, aed: number, from = 1, to = 6) {
  t.t.spend = () => aed;
  for (let d = from; d <= to; d += 1) {
    await t.run(day(d));
    await t.tick(24);
  }
}
const campaign = async (t: T) =>
  (await switches(t.records, C, ORDER))[0]!;

describe("a done names the figure agreed now", () => {
  it.each([400, 500])("raised to 800, done %i leaves the row", async (n) => {
    const t = await live();
    t.budget(2);
    await t.tick();
    const said = await t.say(done(n));
    expect(said).toMatchObject({ ok: false });
    expect(said.ok === false && said.why).toContain("AED 800");
    expect(await t.open()).toHaveLength(1);
    expect(await t.say(done(800))).toEqual({ ok: true });
    await t.tick();
    expect(await t.open()).toEqual([]);
  });
  it("lowered to 200, done 300 leaves the row", async () => {
    const t = await lowered();
    expect(await t.say(done(300))).toMatchObject({ ok: false });
    expect(await t.open()).toHaveLength(1);
  });
  it("is compared anew when the figure changes, and back", async () => {
    const t = await lowered();
    await t.say(done(200));
    await t.tick();
    for (const [share, aed] of [[2, 800], [0.5, 0], [2, 800]]) {
      t.budget(share!);
      await t.tick();
      await t.tick(30);
      expect(await t.open()).toHaveLength(aed ? 1 : 0);
      if (aed) expect((await figures(t))[0]).toContain("AED 800");
    }
  });
  it("words on a raised row hold only for that figure", async () => {
    const t = await live();
    t.budget(2);
    await t.tick();
    await t.answer();
    t.budget(1);
    await t.tick();
    t.budget(2);
    await t.tick();
    expect(await t.open()).toHaveLength(1);
  });
  it("says what a malformed done lacks", async () => {
    const t = await lowered();
    const said = await t.say({ do: "done" });
    expect(said.ok === false && said.why).toContain("dailyAed");
  });
  it("is held to the same through the alarm_answer tool", async () => {
    const t = await live();
    t.budget(2);
    await t.tick();
    const [a] = await t.open();
    const ports = { store: t.store,
      clock: { now: async () => ({ ok: true, instant: t.now() }) } };
    const tool = (agent: string, dailyAed: number) => marketingToolAlarm(
      { run: { client: C, agent, task: { period: "2026-12" } },
        ports } as never, { client: C, kind: a!.kind, subject: a!.subject,
        answer: { kind: "action", words: "I have seen to it.",
          reply: { do: "done", dailyAed } } });
    for (const [agent, aed] of [["account-manager", 500],
      ["operations-manager", 800]] as const) {
      expect(JSON.stringify(await tool(agent, aed))).toContain('"ok":false');
    }
    expect(await t.open()).toHaveLength(1);
    expect(JSON.stringify(await tool("account-manager", 800)))
      .toContain('"answered":true');
    expect(await t.open()).toEqual([]);
  });
  it("is only for whom the row is with", async () => {
    const t = await lowered();
    expect(await t.say(done(200), "operations-manager"))
      .toMatchObject({ ok: false });
    expect(await t.open()).toHaveLength(1);
  });
});

describe("what the campaign spends is checked", () => {
  it("against a declared figure, over two full days", async () => {
    const t = await lowered();
    await t.say(done(200));
    await t.tick();
    await spends(t, 400);
    const [row] = await figures(t);
    expect(row).toContain("declared AED 200");
    expect(row).toContain("AED 400");
    expect(await t.open()).toHaveLength(1);
    expect((await t.state() as { overBudget?: true }).overBudget)
      .toBe(true);
  });
  it("against the cap: one row, no pause of ours", async () => {
    const t = await live();
    await spends(t, 1200, 1, 4);
    const [row] = await figures(t);
    expect(row).toContain("AED 1200");
    expect(row).toContain("AED 400");
    expect(await t.rows()).toHaveLength(1);
    expect(t.paused()).toEqual([]);
  });
  it("and a pause answered on that row really pauses", async () => {
    const t = await live();
    await spends(t, 1200, 1, 3);
    t.reads();
    expect(await t.say(done(0))).toEqual({ ok: true });
    await t.tick();
    expect(t.paused()).toHaveLength(1);
    await t.tick(30);
    expect(await t.open()).toEqual([]);
    expect((await campaign(t)).holds.manager).toBeDefined();
  });
  it("a spend within the margin says nothing", async () => {
    const t = await live();
    await spends(t, 500);
    expect(await t.rows()).toEqual([]);
  });
});

describe("a closed order's budget rows", () => {
  it("end when the pause is confirmed, saying so", async () => {
    const t = await lowered();
    t.reads();
    await t.close();
    await adsCloseJobs(t.e, t.ports, C, day(3));
    expect(await t.open()).toEqual([]);
    expect((await t.rows())[0]!.closedWhy).toContain("paused");
  });
  it.each(["fails", "is not confirmed"])(
    "stay open while the pause %s, answered or not", async (how) => {
      const t = await lowered();
      await t.say(done(200));
      t.ports.run.status = async () => "live";
      if (how === "fails") {
        t.ports.run.pause = async () => { throw new Error("down"); };
      }
      await t.close();
      await adsCloseJobs(t.e, t.ports, C, day(3));
      await adsCloseJobs(t.e, t.ports, C, day(5));
      expect((await figures(t))[0]).toContain("not confirmed");
    });
});

describe("over budget, nothing of ours starts", () => {
  it("not even a campaign a crisis had paused", async () => {
    const t = await live();
    const id = (await campaign(t)).built.campaignId;
    await want(t.e, C, ORDER, id, (s) => { s.holds.crisis = t.now(); });
    await settle(t.e, t.ports, C, ORDER, id, t.now());
    t.budget(0.5);
    await t.tick();
    const starts = t.starts();
    await want(t.e, C, ORDER, id, (s) => { delete s.holds.crisis; });
    await settle(t.e, t.ports, C, ORDER, id, t.now());
    expect(t.starts()).toBe(starts);
  });
  it("and two passes at once raise one row", async () => {
    const t = await live();
    t.budget(0.5);
    await Promise.all([t.tick(), t.tick()]);
    expect(await t.rows()).toHaveLength(1);
  });
});

describe("a pause counts only as the platform says it", () => {
  it("a done 0 with no reading of it leaves the row", async () => {
    const t = await lowered();
    await t.say(done(0));
    await t.tick();
    expect(t.paused()).toHaveLength(1);
    await t.tick(30);
    expect(await t.open()).toHaveLength(1);
  });
  it("and so does a closed order's pause", async () => {
    const t = await lowered();
    await t.close();
    await adsCloseJobs(t.e, t.ports, C, day(3));
    expect((await figures(t))[0]).toContain("not confirmed");
    t.ports.run.status = async () => "paused";
    await adsCloseJobs(t.e, t.ports, C, day(4));
    expect(await t.open()).toEqual([]);
  });
});

describe("a day with no reading is unknown, never nothing", () => {
  it("one day is waited for, two running are told", async () => {
    const t = await live();
    t.t.fail.add("meta");
    await t.tick(24);
    expect(await t.rows()).toEqual([]);
    await t.tick(24);
    const [row] = await figures(t);
    expect(row).toContain("not read");
    expect((await t.state() as { overBudget?: true }).overBudget)
      .toBeUndefined();
    t.t.fail.delete("meta");
    await t.tick(6);
    expect(await t.open()).toEqual([]);
  });
});

describe("after the manager's pause", () => {
  it("a changed figure is a fresh row, and nothing starts", async () => {
    const t = await lowered();
    t.reads();
    await t.say(done(0));
    await t.tick();
    await t.tick(30);
    expect(await t.open()).toEqual([]);
    const starts = t.starts();
    t.budget(2);
    await t.tick();
    await t.tick(30);
    const [row] = await figures(t);
    expect(row).toContain("AED 800");
    expect(row).toContain("stays stopped");
    expect(t.starts()).toBe(starts);
    await t.answer();
    await t.tick(30);
    expect(await t.open()).toEqual([]);
  });
  it.each(["throws", "stays live"])(
    "a pause that %s is the team's matter, not the client's", async (how) => {
      const t = await lowered();
      t.ports.run.status = async () => "live";
      if (how === "throws") {
        t.ports.run.pause = async () => { throw new Error("down"); };
      }
      await t.say(done(0));
      await t.tick();
      await t.tick(30);
      const keys = (await t.records.list("client-message"))
        .map((x) => x.key).filter((k) => k.includes("/switch/"));
      expect(keys).toEqual([]);
      expect((await t.records.list("senior-queue")).length)
        .toBeGreaterThan(0);
      expect(await t.open()).toHaveLength(1);
    });
});
