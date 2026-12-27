// A go-on answers one row of one round: pressed again, or pressed late for
// an older round, it buys nothing and names the row that is open.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingHeldAlarm, marketingMemoryStore,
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
        at(n), "run");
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
