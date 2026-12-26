// The worker-service door: answering a talk-held alarm releases its talk.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingTalkHeldAlarm, marketingTeamTalkId,
  marketingTeamTalkOpen,
} from "@payroll/marketing/marketing";
import { answerAlarm } from "../src";

const CLIENT = "cafe", AT = "2026-12-20T09:00:00Z";
const WORDS = "The agent is back on; ask it again.";

describe("answerAlarm on a held talk", () => {
  it("files the account manager's words on the talk, once", async () => {
    const store = marketingMemoryStore();
    await marketingTeamTalkOpen(store, { client: CLIENT, key: "cafe/x/J1",
      filed: AT, raiser: "operations-manager", decider: "account-manager",
      matter: "launch-stuck: it failed", words: "I try it again",
      fact: "the launch is tried", now: AT });
    const id = marketingTeamTalkId(CLIENT, "cafe/x/J1", AT);
    const t = await store.get(CLIENT, "consult", id);
    if (!t.ok) throw new Error(t.message);
    await marketingTalkHeldAlarm(store, CLIENT, t.record, "held", AT);
    const d = { store, now: async () => AT } as never;
    const ask = () => answerAlarm(d, CLIENT, "talk-held", `talk ${id}`,
      { kind: "action", words: WORDS });
    expect(await ask()).toBe(true);
    expect(await ask()).toBe(false);
    const after = await store.get(CLIENT, "consult", id);
    expect(after.ok && after.record.turns
      .filter((x) => x.text === WORDS).map((x) => x.by))
      .toEqual(["account-manager"]);
  });
});
