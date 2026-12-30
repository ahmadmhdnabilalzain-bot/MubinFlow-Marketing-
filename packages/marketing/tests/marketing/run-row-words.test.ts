// Words without a go on a held run row are kept, by whom and when: the row
// stays open, nothing is released, and the answer says to press Go on. It
// is never a plain refusal that drops the words.
import { describe, expect, it } from "vitest";
import { marketingMemoryStore } from "../../src/marketing";
import { marketingHeldAlarm }
  from "../../src/marketing/services/talks-held";
import { marketingToolAlarm }
  from "../../src/marketing/services/toolhost-figures";

const C = "demo-bakery", AT = "2026-12-20T06:00:00.000Z";

describe("words only on a run row", () => {
  it("are noted on the open row, and say what is needed", async () => {
    const store = marketingMemoryStore();
    await marketingHeldAlarm(store, C, "run o1 logo/brief x", "your order",
      "a held step", AT, "run", "account-manager");
    const said = await marketingToolAlarm({ run: { client: C,
      agent: "account-manager", task: { period: "2026-12-01-31d" } },
    ports: { store, clock: { now: async () => ({ ok: true,
      instant: AT }) } } } as never, { client: C, kind: "talk-held",
      subject: "run o1 logo/brief x",
      answer: { kind: "action", words: "I have looked at it." } });
    expect(said).toMatchObject({ ok: true, output: { answered: false,
      stillNeeded: expect.stringContaining("Go on") } });
    const got = await store.get(C, "alarm", "talk-held/run o1 logo/brief x");
    if (!got.ok) throw new Error(got.message);
    expect(got.record.noted).toEqual([{ by: "account-manager", at: AT,
      words: "I have looked at it." }]);
    expect(got.record.answer).toBeUndefined();
    expect(got.record.closedAt).toBeUndefined();
  });
});
