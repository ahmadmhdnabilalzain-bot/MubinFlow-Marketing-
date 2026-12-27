// The row of a waiting chat, `chat <order>-<service>`, is its order's: an
// answer that decides it wakes that order and no other. Words with no
// declared reply are only noted on it, and wake nothing.
import { describe, expect, it } from "vitest";
import {
  marketingAnswerAlarm, marketingMemoryStore, marketingWatchAfter,
} from "@payroll/marketing/marketing";
import { AT, C, SAFE, turn }
  from "../../marketing/tests/marketing/intake-watch-after-kit";
import { talkAnswered } from "../src/stops";
import type { JobEnv } from "../src/jobs";

describe("an answered chat row", () => {
  it("wakes its own order", async () => {
    const store = marketingMemoryStore();
    const made = await store.create(C, "intake-chat", { client: C,
      order: "o1", service: "website", status: "open", scenario: null,
      floor: {}, brief: {}, ready: false, briefVersion: 0, study: null,
      startedAt: AT, uploads: [], benchmarks: [],
      safeRoad: { at: AT, reason: "a price", turn: 1, told: true },
      turns: [turn("client", "Are you there?"), turn("agent", SAFE)] });
    expect(made.ok).toBe(true);
    let day = 5;
    const now = () => new Date(Date.parse(AT) + day++ * 86_400_000)
      .toISOString();
    const down = async () => { throw new Error("the writer is down"); };
    for (let n = 0; n < 3; n++) {
      await marketingWatchAfter({ store, now }, { write: down,
        watch: async () => ({ ok: true, lost: false, reason: "",
          words: "fine" }) });
    }
    const all = await store.list(C, "alarm");
    const rows = all.ok ? all.records.map((x) => x.record) : [];
    const row = rows.find((a) => a.subject.startsWith("chat o1-website"));
    expect(row?.order).toBe("o1");
    const e = { host: { ports: { store } } } as unknown as JobEnv;
    const since = now();
    expect(await talkAnswered(e, C, since, "o1")).toBe(false);
    expect(await marketingAnswerAlarm(store, C, "talk-held", row!.subject,
      now(), "account-manager", { kind: "action",
        words: "It is AED 900.", reply: { do: "own-reply" } }))
      .toEqual({ ok: true });
    expect(await talkAnswered(e, C, since, "o1")).toBe(true);
    expect(await talkAnswered(e, C, since, "o2")).toBe(false);
  });
});
