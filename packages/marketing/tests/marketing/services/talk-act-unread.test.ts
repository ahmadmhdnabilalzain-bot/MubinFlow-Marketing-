// A read that failed is not "there is no document": the ruling is not
// taken for acted on, and the move is refused.
import { describe, expect, it } from "vitest";
import { marketingActAsk } from
  "../../../src/marketing/services/talks-acted";

describe("a ruling against a document that cannot be read", () => {
  it("is refused aloud and leaves the talk owed", async () => {
    const t = { id: "t", client: "c", channel: "consult",
      asker: "copywriter", to: "marketing-strategist",
      state: "confirmed", stands: false, turns: [],
      ref: { artifact: "research-dossier", version: 1 } } as never;
    const tx = { list: async () => ({ ok: false, message: "down" }),
      get: async () => ({ ok: false }),
      create: async () => ({ ok: true }) } as never;
    const before = JSON.stringify(t);
    expect(await marketingActAsk(tx, t,
      { now: "2026-12-06T09:00:00.000Z", period: "2026-12-01-31d" }, []))
      .toBe(false);
    expect(JSON.stringify(t)).toBe(before);
  });
});
