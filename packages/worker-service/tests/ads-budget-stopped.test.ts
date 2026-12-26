// A campaign that no longer runs: stopped on the row, past its planned
// end, or with a pause the platform has not confirmed. And a day read
// only in part is not a day read.
import { describe, expect, it } from "vitest";
import { live } from "./ads-budget-kit";
import { day } from "./ads-decisions-kit";
import { at, C, ORDER } from "./ads-kit";

type T = Awaited<ReturnType<typeof live>>;
const figures = async (t: T) => (await t.open()).map((a) => a.figures);
const lowered = async () => {
  const t = await live();
  t.budget(0.5);
  await t.tick();
  return t;
};
const pause = { do: "done", dailyAed: 0 };

async function stopped() {
  const t = await lowered();
  t.reads();
  await t.say(pause);
  await t.tick();
  t.budget(2);
  await t.tick();
  return t;
}

describe("a budget raised after the campaign was stopped", () => {
  it("is one clocked row: the day, the sum, the way back", async () => {
    const t = await stopped();
    const [row] = await figures(t);
    expect(row).toContain("AED 800 a day");
    expect(row).toContain("stopped on 2026-12-01");
    expect(row).toContain("does not run");
    expect(row).toContain("a new ads order");
    await t.answer();
    await t.tick(30);
    expect(await t.open()).toHaveLength(1);
    expect(t.starts()).toBe(1);
  });
  it("is gone once a new order runs that platform", async () => {
    const t = await stopped();
    await t.records.put("ads-order", `${C}/again`,
      { launched: { meta: { at: at(100) } } });
    t.ports.order.orders = async () => [ORDER, "again"];
    await t.tick(30);
    expect(await t.open()).toEqual([]);
  });
});

describe("the manager's pause that is not confirmed", () => {
  it.each(["throws", "stays live", "has no reading"])(
    "is an urgent row when the pause %s", async (how) => {
      const t = await lowered();
      if (how !== "has no reading") t.ports.run.status = async () => "live";
      if (how === "throws") {
        t.ports.run.pause = async () => { throw new Error("down"); };
      }
      await t.say(pause);
      await t.tick();
      const [row] = await t.open();
      expect(row!.figures)
        .toContain("pause it on Facebook and Instagram by hand");
      expect(Date.parse(row!.answerBy)).toBeLessThanOrEqual(
        Date.parse(t.now()));
    });
});

describe("after the planned end", () => {
  it("no day is unread; an unconfirmed stop is one row", async () => {
    const t = await live();
    t.t.spend = () => 300;
    for (let d = 1; d <= 40; d += 1) await t.tick(24);
    const all = await figures(t);
    expect(all).toHaveLength(1);
    expect(all[0]).toContain("planned end 2026-12-3");
    expect(all[0]).toContain("does not confirm it stopped");
    expect((await t.rows()).map((a) => a.figures).join())
      .not.toContain("not read");
    t.ports.run.status = async () => "ended";
    await t.tick(24);
    expect(await t.open()).toEqual([]);
  });
});

describe("a day read while it ran", () => {
  it("is read again once over, however long the gap", async () => {
    const t = await live();
    const asked = () => t.calls.filter((l) => l.endsWith("2026-12-02"))
      .length;
    await t.run(day(1));
    expect(asked()).toBe(1);
    await t.run(day(6));
    expect(asked()).toBe(2);
    await t.run(day(8));
    expect(asked()).toBe(2);
  });
});

describe("a budget raised after the daily run stopped it", () => {
  it.each(["at its total", "for unread spend"])(
    "is told when the stop was %s", async (how) => {
      const t = await live();
      t.reads();
      if (how === "at its total") t.t.spend = () => 100000;
      else t.t.fail.add("meta");
      for (let d = 1; d <= 4; d += 1) await t.tick(24);
      expect(t.paused()).toHaveLength(1);
      t.budget(2);
      for (let d = 1; d <= 3; d += 1) await t.tick(24);
      const [row] = await figures(t);
      expect(row).toContain("AED 800 a day");
      expect(row).toContain("does not run");
      expect(await t.open()).toHaveLength(1);
    });
});
