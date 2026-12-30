// A go-on answers one row of one round: pressed again, or pressed late for
// an older round, it buys nothing and names the row that is open.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingHeldAlarm, marketingMemoryStore,
  marketingRound,
} from "../../../src/marketing";

const CLIENT = "cafe";
const at = (n: number) => `2026-12-2${n}T08:00:00.000Z`;

describe.each([["a lost send", "paid:abc123"], ["a file gone", "social-paper"],
  ["spent makes", "p1/makes"], ["a job-folder age row", "age:0a1b2c3d4e5f"],
  ["an order's age row", "p1/age-0a1b2c3d4e5f"]])("%s", (_name, matter) => {
  it("an older round's go-on buys nothing", async () => {
    const store = marketingMemoryStore();
    const raise = async (n: number) => {
      const subject = `run J-1 ${matter} ${at(n)}`;
      await marketingHeldAlarm(store, CLIENT, subject, "job J-1", "held",
        at(n), "run", "account-manager");
      return subject;
    };
    const press = (subject: string) => marketingAnswerAlarm(store, CLIENT,
      "talk-held", subject, at(3), "account-manager",
      { kind: "action", words: "Buy it again.", goOn: true });
    const first = await raise(1);
    expect((await press(first)).ok).toBe(true);
    const second = await raise(2);
    const stale = await press(first);
    expect(stale.ok).toBe(false);
    expect(stale.ok ? "" : stale.why).toContain(second);
    const open = await store.get(CLIENT, "alarm", `talk-held/${second}`);
    expect(open.ok && open.record.answer).toBeFalsy();
    const old = await store.get(CLIENT, "alarm", `talk-held/${first}`);
    expect(old.ok && old.record.goOns).toBe(1);
    expect((await press(second)).ok).toBe(true);
  });
});

// one standing matter keeps one row, which reopens: the row's round says
// which sight of it a go-on answers
describe.each([["a lost send", "paid:abc123"], ["a file gone", "social-paper"],
  ["spent makes", "p1/makes"], ["a job-folder age row", "age:0a1b2c3d4e5f"],
  ["an order's age row", "p1/age-0a1b2c3d4e5f"],
  ["an order's held row", "copy-deliverable"]])("%s, reopened",
  (_name, matter) => {
    it("an old tap buys nothing, a new one exactly once", async () => {
      const store = marketingMemoryStore();
      const subject = `run J-1 ${matter} ${at(1)}`;
      const raise = (n: number) => marketingHeldAlarm(store, CLIENT,
        subject, "job J-1", `held ${n}`, at(n), "run", "account-manager");
      const press = (round: number) => marketingAnswerAlarm(store, CLIENT,
        "talk-held", subject, at(5), "account-manager",
        { kind: "action", words: "Buy it again.", goOn: true, round });
      const row = async () => {
        const got = await store.get(CLIENT, "alarm", `talk-held/${subject}`);
        if (!got.ok) throw new Error("no row");
        return got.record;
      };
      await raise(1);
      expect((await press(0)).ok).toBe(true);
      // lost again: the same row reopens, round 1
      await raise(2);
      expect((await row()).answer).toBeUndefined();
      expect(marketingRound(await row())).toBe(1);
      // refused, and told the round to answer with: no dead end
      const old = await press(0);
      expect(old.ok ? "" : old.why).toContain("answer again with round: 1");
      expect((await row()).answer).toBeUndefined();
      // two tabs on the new round: one buys, the other does not
      expect((await press(1)).ok).toBe(true);
      expect((await press(1)).ok).toBe(false);
      expect((await row()).goOns).toBe(2);
    });
  });
