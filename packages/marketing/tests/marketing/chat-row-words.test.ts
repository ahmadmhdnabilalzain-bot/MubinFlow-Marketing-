// Plain words on a chat row are noted, never an answer: the row stays open
// and the caller is told what is still needed.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryStore, marketingWatchAfter,
} from "../../src/marketing";
import { marketingToolAlarm }
  from "../../src/marketing/services/toolhost-figures";
import { AT, C, SAFE, turn } from "./intake-watch-after-kit";

describe("plain words on a chat row", () => {
  it("leaves it open and says what is still needed", async () => {
    const store = marketingMemoryStore();
    await store.create(C, "intake-chat", { client: C, order: "o1",
      service: "website", status: "open", scenario: null, floor: {},
      brief: {}, ready: false, briefVersion: 0, study: null, startedAt: AT,
      uploads: [], benchmarks: [],
      safeRoad: { at: AT, reason: "a price", turn: 1, told: true },
      turns: [turn("client", "Are you there?"), turn("agent", SAFE)] });
    let day = 5;
    const now = () => new Date(Date.parse(AT) + day++ * 86_400_000)
      .toISOString();
    const down = async () => { throw new Error("the writer is down"); };
    const watch = async () => ({ ok: true as const, lost: false,
      reason: "", words: "fine" });
    for (let n = 0; n < 3; n++) {
      await marketingWatchAfter({ store, now }, { write: down, watch });
    }
    const said = await marketingToolAlarm({ run: { client: C,
      agent: "account-manager", task: { period: "2027-01-01-31d" } },
    ports: { store, clock: { now: async () => ({ ok: true,
      instant: now() }) } } } as never, { client: C, kind: "talk-held",
      subject: "chat o1-website", answer: { kind: "action",
        words: "I am looking into the price." } });
    expect(said).toMatchObject({ ok: true, output: { answered: false,
      stillNeeded: expect.stringContaining("own-reply") } });
    const got = await store.get(C, "alarm", "talk-held/chat o1-website");
    expect(got.ok && got.record.answer).toBeUndefined();
    expect(got.ok && got.record.closedAt).toBeUndefined();
  });
});
