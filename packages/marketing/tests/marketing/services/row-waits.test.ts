// Words said on a row end nothing: it goes up over the clock, and the
// operations manager may still answer it (LEDGER 5ef).
import { describe, expect, it } from "vitest";
import {
  marketingAlarmsToEscalate, marketingRowOpen,
} from "@payroll/engine/marketing";
import {
  marketingAnswerAlarm, marketingClientRow, marketingMemoryStore,
} from "../../../src/marketing";
import { marketingFigureSteps }
  from "../../../src/marketing/services/orchestrator-figures";

const C = "c1";
const AT = "2026-12-21T06:00:00.000Z";
const LATER = "2026-12-23T06:00:00.000Z";
const SUBJECT = "picture J-3 p3";

async function answered() {
  const store = marketingMemoryStore();
  await marketingClientRow(store, C, SUBJECT, "A picture waits.", AT);
  const say = (by: "account-manager" | "operations-manager", at: string,
    words: string) => marketingAnswerAlarm(store, C, "talk-held", SUBJECT,
    at, by, { kind: "action", words });
  const read = async () => {
    const got = await store.get(C, "alarm", `talk-held/${SUBJECT}`);
    if (!got.ok) throw new Error(got.message);
    return got;
  };
  expect(await say("account-manager", AT, "I will look at it."))
    .toEqual({ ok: true });
  return { store, say, read };
}

describe("a row the account manager answered in words", () => {
  it("stays open and goes up when its time passes", async () => {
    const x = await answered();
    const row = (await x.read()).record;
    expect(marketingRowOpen(row)).toBe(true);
    expect(marketingAlarmsToEscalate([row], AT)).toEqual([]);
    expect(marketingAlarmsToEscalate([row], LATER)).toHaveLength(1);
  });

  it("is then the operations manager's to answer, once", async () => {
    const x = await answered();
    const { record, version } = await x.read();
    await x.store.replace(C, "alarm", { ...record, escalatedAt: LATER,
      escalatedTo: "operations-manager" }, version);
    const steps = () => marketingFigureSteps(x.store, C, "2026-12", LATER);
    expect((await steps()).filter((s) => s.artifact === "escalation"))
      .toMatchObject([{ by: "operations-manager",
        key: expect.stringMatching(/-up$/) }]);
    expect(await x.say("operations-manager", LATER, "Looked: still waits."))
      .toEqual({ ok: true });
    expect((await x.say("operations-manager", LATER, "Again.")).ok)
      .toBe(false);
    expect((await steps()).filter((s) => s.artifact === "escalation"))
      .toEqual([]);
    expect(marketingRowOpen((await x.read()).record)).toBe(true);
  });
});
