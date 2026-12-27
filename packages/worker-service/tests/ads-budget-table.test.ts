// Who stopped the campaign, whether the stop is confirmed, and whether
// the client raises the budget after: who is told, and how often.
import { describe, expect, it } from "vitest";
import { adsCloseJobs } from "../src/ads-close";
import { settle, switches, want } from "../src/ads-switch";
import { live } from "./ads-budget-kit";
import { day } from "./ads-decisions-kit";
import { C, ORDER } from "./ads-kit";

type T = Awaited<ReturnType<typeof live>>;
type Who = "manager" | "total" | "unreadable" | "closed" | "end"
  | "crisis";
type Pause = "confirmed" | "failed" | "unknown";

/** The platform as the case has it: after our pause it reads paused,
 * stays live, or says nothing. */
function platform(t: T, how: Pause) {
  if (how === "confirmed") return t.reads();
  if (how === "failed") {
    t.ports.run.status = async () => "live";
    t.ports.run.pause = async () => { throw new Error("down"); };
  }
}

async function stop(t: T, who: Who) {
  const days = async (n: number) => {
    for (let d = 0; d < n; d += 1) await t.tick(24);
  };
  if (who === "manager") {
    t.budget(0.5);
    await t.tick();
    await t.say({ do: "done", dailyAed: 0 });
    return days(2);
  }
  if (who === "total") t.t.spend = () => 100000;
  if (who === "unreadable") t.t.fail.add("meta");
  if (who === "total" || who === "unreadable") return days(4);
  if (who === "end") return days(34);
  const id = (await switches(t.records, C, ORDER))[0]!.built.campaignId;
  if (who === "closed") {
    await t.close();
    await adsCloseJobs(t.e, t.ports, C, day(2));
    return;
  }
  await want(t.e, C, ORDER, id, (s) => { s.holds.crisis = t.now(); });
  await settle(t.e, t.ports, C, ORDER, id, t.now());
  return days(2);
}

const WHO: Who[] = ["manager", "total", "unreadable", "closed", "end",
  "crisis"];
const PAUSE: Pause[] = ["confirmed", "failed", "unknown"];
const CASES = WHO.flatMap((who) => PAUSE.flatMap((how) =>
  [false, true].map((raise) => [who, how, raise] as const)));

/** Open rows the account manager has after the case. */
function rows(who: Who, how: Pause, raise: boolean) {
  if (raise) return 1;
  // unraised: only a stop nobody confirms is left to tell of
  return how !== "confirmed" && (who === "manager" || who === "end"
    || who === "unreadable" || who === "total") ? 1 : 0;
}

describe("who stopped, was it confirmed, was it raised", () => {
  it.each(CASES)("%s, pause %s, raise %s", async (who, how, raise) => {
    const t = await live();
    platform(t, how);
    await stop(t, who);
    if (raise) t.budget(2);
    for (let d = 0; d < 3; d += 1) {
      await t.tick(24);
      if (who === "closed") {
        await adsCloseJobs(t.e, t.ports, C, day(3 + d));
      }
    }
    const said = (await t.msgs()).map((m) => m.en).join(" ");
    expect(said).not.toContain("could not pause");
    const open = await t.open();
    expect(open.map((a) => a.figures).length, open[0]?.figures)
      .toBe(rows(who, how, raise));
    expect((await t.rows()).length).toBeLessThanOrEqual(1);
    if (how === "failed") {
      expect((await t.records.list("senior-queue")).length)
        .toBeGreaterThan(0);
    }
  });
});

describe("a stopped campaign's row", () => {
  it("takes no running figure, and says the way", async () => {
    const t = await live();
    t.reads();
    await stop(t, "total");
    t.budget(2);
    await t.tick(24);
    const said = await t.say({ do: "done", dailyAed: 800 });
    expect(said.ok === false && said.why).toContain("nothing can run");
    expect(said.ok === false && said.why).toContain("a new ads order");
  });
  it("two passes at once after a stop raise one row", async () => {
    const t = await live();
    t.reads();
    await stop(t, "total");
    t.budget(2);
    await Promise.all([t.tick(24), t.tick(24)]);
    expect(await t.rows()).toHaveLength(1);
    expect(await t.open()).toHaveLength(1);
  });
});

describe("a raise where nothing can run", () => {
  it("on a closed order: one row, a new order, gone if undone",
    async () => {
      const t = await live();
      t.reads();
      await stop(t, "closed");
      t.budget(2);
      for (const d of [3, 4, 5]) {
        await adsCloseJobs(t.e, t.ports, C, day(d));
      }
      const [row] = await t.open();
      expect(row!.figures).toContain("the order is closed");
      expect(row!.figures).toContain("a raise needs a new ads order");
      expect(await t.rows()).toHaveLength(1);
      t.budget(1);
      await adsCloseJobs(t.e, t.ports, C, day(6));
      expect(await t.open()).toEqual([]);
    });
  it("during a crisis hold: it waits, and is asked once after", async () => {
    const t = await live();
    t.reads();
    await stop(t, "crisis");
    const id = (await switches(t.records, C, ORDER))[0]!.built.campaignId;
    t.budget(2);
    await t.tick(24);
    const [row] = await t.open();
    expect(row!.figures).toContain("waits until the crisis hold is lifted");
    expect(row!.figures).not.toContain("raise it on the platform");
    const said = await t.say({ do: "done", dailyAed: 800 });
    expect(said.ok === false && said.why).toContain("crisis hold");
    await t.answer();
    await t.tick(48);
    expect(await t.open()).toEqual([]);
    await want(t.e, C, ORDER, id, (s) => { delete s.holds.crisis; });
    await settle(t.e, t.ports, C, ORDER, id, t.now());
    await t.tick(24);
    expect((await t.open())[0]!.figures).toContain("raise it on the");
    await t.answer();
    await t.tick(48);
    expect(await t.open()).toEqual([]);
  });
});

describe("a raise is measured from the lowest figure since the stop", () => {
  const cases = (["total", "end", "closed"] as const).flatMap((who) =>
    [0.2, 0].map((low) => [who, low] as const));
  it.each(cases)("%s, lowered to %s then raised", async (who, low) => {
    const t = await live();
    t.reads();
    await stop(t, who);
    const pass = async (d: number) => {
      await t.tick(24);
      if (who === "closed") {
        await adsCloseJobs(t.e, t.ports, C, day(d));
      }
    };
    t.budget(low);
    await pass(40);
    expect(await t.open()).toEqual([]);
    t.budget(0.6);
    await pass(41);
    const month = who === "closed";
    const sum = (share: number) => `AED ${
      Math.round((month ? 12001 : 400) * share)}`;
    const said = async () => {
      const open = await t.open();
      expect(open).toHaveLength(1);
      return open[0]!.figures;
    };
    const raised = (to: number) => `the client raised the budget from ${
      sum(low)} to ${sum(to)} a ${month ? "month" : "day"}`;
    expect(await said()).toContain(raised(0.6));
    t.budget(0.8);
    await pass(42);
    expect(await said()).toContain(raised(0.8));
    expect((await t.rows()).filter((a) => !a.closedAt)).toHaveLength(1);
    t.budget(low);
    await pass(43);
    expect(await t.open()).toEqual([]);
  });
});

describe("one campaign never has two rows", () => {
  it.each([0.2, 0.6])("closed, pause failed, budget %s", async (share) => {
    const t = await live();
    platform(t, "failed");
    t.budget(0.5);
    await t.tick();
    await stop(t, "closed");
    t.budget(share);
    for (const d of [3, 4]) await adsCloseJobs(t.e, t.ports, C, day(d));
    const open = await t.open();
    expect(open.map((a) => a.figures)).toHaveLength(1);
    expect(open[0]!.figures).toContain("not confirmed");
    if (share > 0.5) expect(open[0]!.figures).toContain("raised the budget");
  });
});

describe("back to the lowest figure or below", () => {
  it.each([0.2, 0.1])("after a stop, %s closes the row", async (share) => {
    const t = await live();
    t.reads();
    await stop(t, "total");
    t.budget(0.2);
    await t.tick(24);
    t.budget(0.6);
    await t.tick(24);
    expect(await t.open()).toHaveLength(1);
    t.budget(share);
    await t.tick(24);
    expect(await t.open()).toEqual([]);
  });
});
