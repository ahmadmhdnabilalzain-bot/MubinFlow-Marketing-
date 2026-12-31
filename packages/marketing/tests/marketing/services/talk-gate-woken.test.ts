// A gate talk woken after silence is still ruled with the case: the one
// asking a wake allows keeps what the ruler is shown (5dp).
import {
  marketingTalkForced, marketingTalkOpen, marketingTalkUnheard,
  marketingTalkUp, marketingTalkNeedsPerson,
  marketingTalkWakeAt, type MarketingSeen,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import {
  marketingGateTalksTakeUp,
} from "../../../src/marketing/services/talks-gate-take-up";
import { marketingStoreTalks } from "../../../src/marketing/services/talks-n";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";

const C = "c1", AT = "2026-12-25T09:00:00.000Z";
const SEEN = { brief: "b", client: "c", work: "w" };

describe("a gate talk the ruler was silent on", () => {
  it("is ruled on the wake with what the ruler is shown", async () => {
    const store = marketingMemoryStore();
    const shelf = marketingStoreTalks(store, C);
    // gone up, and the manager said nothing until the talk was held
    let t: MarketingTalk = marketingTalkForced(marketingTalkOpen({
      id: "g:ed", client: C,
      channel: "reader-panel", opener: "arabic-editor", to: "copywriter",
      question: "The line reads badly." }, AT));
    await marketingTalkUp(t, { seen: () => SEEN,
      rule: async () => ({ words: "" }) as never,
      have: async () => ({ confirmed: true, words: "Noted." }) },
    () => AT, async (x) => { t = x; }).catch(() => undefined);
    while (!marketingTalkNeedsPerson(t)) {
      t = marketingTalkUnheard(t, t.ruler!, AT);
    }
    await shelf.put(t);
    const shown: (MarketingSeen | undefined)[] = [];
    await marketingGateTalksTakeUp(store, C, { seen: () => SEEN,
      rule: async (_t: unknown, seen?: MarketingSeen) => {
        shown.push(seen);
        return { stands: true, words: "It stands." };
      },
      have: async () => ({ confirmed: true, words: "Noted." }) } as never,
    "2027-01-15T09:00:00.000Z").catch(() => 0);
    expect(shown).toEqual([SEEN]);
  });
});
