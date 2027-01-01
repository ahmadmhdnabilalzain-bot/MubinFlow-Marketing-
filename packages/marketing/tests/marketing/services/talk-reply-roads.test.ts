// A reply that cannot be taken goes back with its why at that seat's next
// due call, on the gate road and in the app's prompt.
import {
  marketingTalkForced, marketingTalkOpen, marketingTalkSentWhy,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import { pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";
import { marketingGateTalksTakeUp }
  from "../../../src/marketing/services/talks-gate-take-up";
import { marketingTalkTodo }
  from "../../../src/marketing/services/orchestrator-todo";

const at = (m: number) => new Date(Date.UTC(2026, 11, 7, 9, m))
  .toISOString();
const WORDS = "Fine by me, carry on.";

describe("an unreadable reply", () => {
  it("is asked for once, then carried into the next asking", async () => {
    const store = marketingMemoryStore();
    await store.create("demo", "consult", marketingTalkForced(
      marketingTalkOpen({ id: "talk-1", client: "demo", n: 1,
        channel: "reader-panel", opener: "copywriter",
        to: "graphic-designer", question: "The light is cold." }, at(0))));
    const got = async () => {
      const r = await store.get("demo", "consult", "talk-1");
      if (!r.ok) throw new Error(r.message);
      return r.record as MarketingTalk;
    };
    const read: string[][] = [];
    // no points against what it was asked: the reply cannot be taken
    const bare = async (who: string, t: MarketingTalk) => {
      read.push([who, ...marketingTalkSentWhy(t, who)]);
      return { confirmed: true, words: WORDS };
    };
    // the ruler's reply is pointed, so that the sides come to be asked
    const seats = { ...pointedSeats({
      seen: () => ({ brief: "b", client: "c", work: "w" }),
      rule: async () => ({ words: "Keep it warm.", stands: true }) }),
    have: bare, word: bare };
    for (const min of [0, 0, 10, 20]) {
      await marketingGateTalksTakeUp(store, "demo", seats as never, at(min))
        .catch(() => undefined);
    }
    const [first, second] = read.filter((x) => x[0] === read[0]![0]);
    expect(first).toHaveLength(1);
    expect(second!.join(" ")).toContain(WORDS);
    // the same minute again asks nobody; each later pass at most once
    expect(read.filter((x) => x[0] === read[0]![0])).toHaveLength(2);
    const t = await got(), who = read[0]![0]!;
    const todo = marketingTalkTodo(t, who);
    expect(todo).toContain("Sent back to you");
    expect(todo).toContain(WORDS);
  });
});
