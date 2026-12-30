// A matter that comes back after its row was answered and closed tells
// somebody again: the row opens anew with a step of its own. While one
// opening stands it is told once.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingFigureSteps, marketingMemoryStore,
} from "../../../src/marketing";
import {
  marketingHeldAlarm, marketingHeldOver,
} from "../../../src/marketing/services/talks-held";

const CLIENT = "rimal-cafe", PERIOD = "2026-12";
const at = (day: number) => `2026-12-${String(day).padStart(2, "0")}`
  + "T09:00:00.000Z";

async function world(subject: string) {
  const store = marketingMemoryStore();
  const raise = (when: string) => marketingHeldAlarm(store, CLIENT, subject,
    subject, "the shop has no picture", when, "client-words",
    "account-manager");
  const open = async () => {
    const got = await store.list(CLIENT, "alarm",
      (a) => a.answer === undefined && a.closedAt === undefined);
    return got.ok ? got.records.length : -1;
  };
  const steps = async (when: string) => (await marketingFigureSteps(store,
    CLIENT, PERIOD, when)).map((s) => s.key);
  const answered = async (when: string) => {
    const got = await marketingAnswerAlarm(store, CLIENT, "talk-held",
      subject, when, "account-manager",
      { kind: "action", words: "seen to" });
    expect(got).toEqual({ ok: true });
  };
  return { store, raise, open, steps, answered };
}

describe.each(["picture order-1", "talk J1/pictures/media-review:item-1"])(
  "a row of %s", (subject) => {
    it("opens anew when the matter returns after it was closed",
      async () => {
        const w = await world(subject);
        expect(await w.raise(at(1))).toBe(true);
        const first = await w.steps(at(1));
        expect(first).toHaveLength(1);
        await w.answered(at(2));
        expect(await marketingHeldOver(w.store, CLIENT, subject,
          "it went on", at(2))).toBe(true);
        expect(await w.open()).toBe(0);
        expect(await w.raise(at(3))).toBe(true);
        expect(await w.open()).toBe(1);
        const again = await w.steps(at(3));
        expect(again).toHaveLength(1);
        expect(again[0]).not.toBe(first[0]);
        // the same opening, ten ticks: one row, the same step
        for (let n = 0; n < 10; n++) await w.raise(at(3));
        expect(await w.open()).toBe(1);
        expect(await w.steps(at(3))).toEqual(again);
      });

    it("stays settled where a person settled it", async () => {
      const w = await world(subject);
      await w.raise(at(1));
      const got = await w.store.get(CLIENT, "alarm", `talk-held/${subject}`);
      if (!got.ok) throw new Error(got.message);
      await w.store.replace(CLIENT, "alarm", { ...got.record,
        answer: { by: "account-manager", at: at(2), kind: "action",
          words: "settled" }, closedAt: at(2) }, got.version);
      await w.raise(at(3));
      expect(await w.open()).toBe(0);
    });
  });
