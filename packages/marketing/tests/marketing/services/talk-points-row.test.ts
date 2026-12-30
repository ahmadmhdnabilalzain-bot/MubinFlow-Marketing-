// A seat that never gives every point of its message: nothing of it is
// filed, the talk stays open and one team row says who left out what.
import { describe, expect, it } from "vitest";
import {
  marketingTalkForced, marketingTalkOpen, marketingTalkUp,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { marketingTalksHeldTold } from "../../../src/marketing";
import { marketingMemoryStore } from "../../../src/marketing/memory";

const AT = "2026-12-30T09:00:00.000Z", C = "demo";

describe("a ruling that lacks a point, every time", () => {
  it("files no ruling and tells the team once, with what", async () => {
    let t: MarketingTalk = marketingTalkForced(marketingTalkOpen({
      id: "g:ed", client: C, channel: "reader-panel",
      opener: "arabic-editor", to: "copywriter",
      question: "The line reads badly." }, AT));
    let asked = 0;
    await expect(marketingTalkUp(t, {
      rule: async () => { asked += 1;
        return { stands: false, words: "Fix it." }; },
      have: async () => ({ confirmed: true, words: "Yes." }),
    }, () => AT, (x) => { t = x; })).rejects.toThrow("gave no words");
    expect(asked).toBe(3);
    expect(t.state).toBe("open");
    expect(t.turns.filter((x) => x.kind === "ruling")).toEqual([]);
    const store = marketingMemoryStore();
    for (let n = 0; n < 2; n += 1) {
      await marketingTalksHeldTold(store, C, [t], "the reading", AT);
    }
    const rows = await store.list(C, "alarm");
    if (!rows.ok) throw new Error(rows.message);
    expect(rows.records).toHaveLength(1);
    expect(JSON.stringify(rows.records[0]!.record)).toContain(
      "creative-director left out: Sent back. A decision must say");
    // the team's line holds it; the words a client reads never do
    const row = rows.records[0]!.record as { clientWords: string };
    expect(row.clientWords).not.toContain("left out");
  });
});
