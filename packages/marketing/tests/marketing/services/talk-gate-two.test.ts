// A gate talk with both sides due: each is asked in its own call, and a
// new ruling never restarts the asks of a side already silent.
import {
  marketingTalkForced, marketingTalkOpen, marketingTalkRule,
  marketingTalkRefused, marketingTalkSilent, marketingTalkUnheard,
  type MarketingTalk,
} from "@payroll/engine/marketing";
import { describe, expect, it } from "vitest";
import {
  marketingGateTalksTakeUp,
} from "../../../src/marketing/services/talks-gate-take-up";
import { marketingStoreTalks } from "../../../src/marketing/services/talks-n";
import { marketingMemoryStore } from "../../../src/marketing/memory/store";

const C = "c1", AT = "2026-12-25T09:00:00.000Z";
const after = (min: number) =>
  new Date(Date.parse(AT) + min * 60_000).toISOString();
const SIDES = ["arabic-editor", "copywriter"];

/** Ruled, and neither side has a word on the ruling. */
function mute(): MarketingTalk {
  const opened = marketingTalkForced(marketingTalkOpen({ id: "g:ed",
    client: C, channel: "reader-panel", opener: "arabic-editor",
    to: "copywriter", question: "The line reads badly." }, AT));
  const ruled = marketingTalkRule(opened, opened.ruler!, "Cut line two.",
    AT, false);
  if (!ruled.ok) throw new Error(ruled.why);
  let t = ruled.talk;
  for (const who of [t.asker, t.to]) {
    for (let n = 0; n < 3; n += 1) t = marketingTalkUnheard(t, who, AT);
  }
  return t;
}

describe("a gate talk with two sides due", () => {
  it("calls each due side once at each of its times", async () => {
    const store = marketingMemoryStore();
    const shelf = marketingStoreTalks(store, C);
    await shelf.put(mute());
    const called: string[] = [];
    const seats = { have: async (who: string) => {
      called.push(who);
      return { confirmed: false, words: "" };
    }, rule: async () => ({ words: "" }) } as never;
    for (const min of [10, 60, 360]) {
      const before = called.length;
      await marketingGateTalksTakeUp(store, C, seats, after(min))
        .catch(() => 0);
      expect(called.slice(before).sort(), `at ${min}`).toEqual(SIDES);
    }
  });
  it("a new ruling leaves a silent side silent until its time", () => {
    let t = mute();
    // the other side, woken, asks; the manager rules again
    const at = after(10);
    t = { ...t, turns: [...t.turns, { by: t.asker, kind: "event",
      text: `${t.asker} is asked again`, at, reasked: true }] };
    const no = marketingTalkRefused(t, t.asker, "Which line?", at);
    if (!no.ok) throw new Error(no.why);
    const ruled = marketingTalkRule(no.talk, t.ruler!, "Cut line two.", at,
      false);
    if (!ruled.ok) throw new Error(ruled.why);
    expect(marketingTalkSilent(ruled.talk, t.to)).toBe(true);
    expect(marketingTalkSilent(ruled.talk, t.asker)).toBe(false);
  });
});
