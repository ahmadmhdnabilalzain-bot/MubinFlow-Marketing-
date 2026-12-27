// A person's answer on a held row of an order wakes that order at the next
// tick, however long it rested: the row is told under the order's client,
// and the give-up count starts anew (LEDGER 5ef). The real job-rows pass,
// release road and job slot.
import { describe, expect, it } from "vitest";
import { MarketingAlarmKind } from "@payroll/contract";
import { CLIENT } from "./kit";
import { ORDER, world, type Kind } from "./wake-kit";

describe("a given-up order whose held row is answered", () => {
  it.each([["social", "INT-social-"], ["comments", "INT-comments-"],
    ["website and pictures", "INT-"]])(
    "is found from the order for a %s job", async (_name, start) => {
      const w = await world((o) => `${start}${o.toLowerCase()}`);
      w.hold("talk-1");
      await w.gaveUp();
      expect((await w.open()).client).toBe(CLIENT);
    }, 60_000);

  it("is never our own where no order has the job", async () => {
    const w = await world(() => "INT-social-gone");
    w.hold("talk-1");
    await w.gaveUp();
    const got = await w.open();
    expect(got.client).toBe("us");
    expect(got.figures).toContain("owner not found");
  }, 60_000);
  it("closes the copy under our name once the order is there",
    async () => {
      const w = await world(() => "INT-social-o-late");
      w.hold("talk-1");
      await w.rows();
      await w.order("o-late");
      await w.rows();
      expect((await w.open()).client).toBe(CLIENT);
      expect(await w.openOf("us")).toBe(0);
    }, 60_000);

  it.each([24, 72, 240])("runs at the next tick, %i hours later",
    async (hours) => {
      const w = await world();
      w.hold("talk-1");
      await w.gaveUp();
      const before = w.count().ran;
      await w.tick(hours);
      const answered = await w.answer();
      expect(answered.client).toBe(CLIENT);
      await w.restart();
      await w.rows();
      await w.tick();
      expect(w.count()).toEqual({ ran: expect.any(Number), sent: 1 });
      expect(w.count().ran).toBeLessThanOrEqual(before + 2);
    }, 60_000);

  it("wakes once for each of two answers, with no hot loop", async () => {
    const w = await world();
    w.hold("talk-1");
    await w.gaveUp();
    await w.tick(240);
    await w.answer();
    // the tick may come before the row is released: it wakes again after
    await w.tick();
    await w.rows();
    await w.tick();
    expect(w.count().sent).toBe(1);
    const ran = w.count().ran;
    await w.tick();
    await w.tick();
    expect(w.count().ran).toBe(ran);
  }, 60_000);

  it("is not woken by a stop", async () => {
    const w = await world();
    w.hold("talk-1");
    await w.gaveUp();
    await w.tick(240);
    // a stop on a list row is taken: nothing is bought, it wakes nothing
    expect((await w.answer(true)).got).toMatchObject({ ok: true });
    const ran = w.count().ran;
    await w.rows();
    await w.tick();
    expect(w.count()).toEqual({ ran, sent: 0 });
  }, 60_000);

  it("is woken by each of two lost takes, answered in turn", async () => {
    const w = await world();
    w.hold("talk-1");
    await w.gaveUp();
    await w.tick(72);
    await w.answer();
    w.hold("talk-2");
    await w.rows();
    for (let i = 0; i < 9; i++) await w.tick(200);
    expect(w.count().sent).toBe(0);
    await w.answer();
    await w.rows();
    await w.tick();
    expect(w.count().sent).toBe(1);
  }, 60_000);

  it("is one try for an answer, and the count is not set anew",
    async () => {
      const w = await world();
      w.hold("talk-1");
      await w.gaveUp();
      await w.tick(72);
      await w.answer();
      const ran = w.count().ran;
      // before the release, at it, and 30 hours of ticks after
      await w.tick();
      await w.rows();
      w.hold("talk-2");
      for (let i = 0; i < 30; i++) await w.tick(1);
      expect(w.count().ran).toBe(ran + 1);
    }, 60_000);

  it("takes no try for words alone on a run row, which are noted",
    async () => {
      const w = await world();
      w.hold("talk-1");
      await w.gaveUp();
      const ran = w.count().ran;
      await w.answerRow("talk-held", `run ${ORDER} talk-7 x`,
        { order: ORDER }, false).catch(() => undefined);
      for (let n = 0; n < 9; n++) await w.tick(1);
      expect(w.count().ran).toBe(ran);
    }, 60_000);

  const rows: [Kind, string, string][] = [
    ["talk-held", `run ${ORDER} talk-8 x`, ORDER],
    ["talk-held", "run C-0007-J002 talk-9 x", ORDER],
    ["talk-held", `chat ${ORDER}-website`, ORDER],
    ["talk-held", "ads budget 0123456789abcdef", ORDER],
    ["talk-held", `list abc INT-social-${ORDER} talk-1 x`,
      `INT-social-${ORDER}`],
  ];
  it.each(rows)("takes one try for an answered %s row (%s)",
    async (kind, subject, order) => {
      const w = await world();
      w.hold("talk-1");
      await w.gaveUp();
      const ran = w.count().ran;
      await w.answerRow(kind, subject, { order });
      // a listed row counts from its release, which this one has not had
      const woken = subject.startsWith("list ") ? 0 : 1;
      for (let i = 0; i < 9; i++) await w.tick(1);
      expect(w.count().ran).toBe(ran + woken);
    }, 60_000);

  it.each(["o-other", "INT-social-o-other"])(
    "takes no try for an answer on another order's row (%s)",
    async (other) => {
      const w = await world();
      w.hold("talk-1");
      await w.gaveUp();
      await w.order("o-other");
      const ran = w.count().ran;
      // its name says this order; what it carries decides
      await w.answerRow("talk-held", `stuck ${ORDER} x`, { order: other });
      for (let i = 0; i < 9; i++) await w.tick(1);
      expect(w.count().ran).toBe(ran);
    }, 60_000);

  it("takes no try for an answer on a row of no order", async () => {
    const w = await world();
    w.hold("talk-1");
    await w.gaveUp();
    const ran = w.count().ran;
    await w.unrelated();
    await w.answerRow("grant-lapse", "meta/2026-12-07");
    for (let i = 0; i < 9; i++) await w.tick(200);
    // the clock's own weekly tries are not the answer's
    expect(w.count().ran).toBe(ran);
  }, 60_000);

  it.each(MarketingAlarmKind.options)(
    "takes one try for an answered %s row of the order's job",
    async (kind) => {
      const w = await world();
      w.hold("talk-1");
      await w.gaveUp();
      const number = await w.jobNumber();
      const ran = w.count().ran;
      await w.answerRow(kind, "x", { jobNumber: number });
      for (let i = 0; i < 9; i++) await w.tick(1);
      expect(w.count().ran).toBe(ran + 1);
    }, 60_000);

});

describe("a matter held again after its release", () => {
  it("keeps one row, saying it was answered", async () => {
    const w = await world();
    w.hold("talk-1");
    await w.gaveUp();
    for (let n = 1; n <= 3; n++) {
      await w.answer();
      await w.tick();
      await w.rows();
      w.hold("talk-1");
      await w.rows();
    }
    expect(await w.openOf(CLIENT)).toBe(1);
    expect((await w.open()).figures).toContain("answered 3 time(s)");
  }, 60_000);
});
