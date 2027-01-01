// Two sides due at one tick: each asking stands alone, and one that threw
// waits its gap like any other.
import { describe, expect, it } from "vitest";
import {
  marketingTalkForced, marketingTalkOpen, marketingTalkRule,
  marketingTalkUnheard, marketingTalkWakeAt,
} from "@payroll/engine/marketing";
import { marketingTalksWake } from
  "../../../src/marketing/services/talks-wake";
import { CLIENT, m2aRig } from "./m2a-kit";

const at = (hm: string) => `2026-12-06T${hm}:00.000Z`;

/** Ruled, and neither side has a word on the ruling. */
function mute() {
  const opened = marketingTalkForced(marketingTalkOpen({ id: "talk-2",
    client: CLIENT, n: 1, channel: "consult", opener: "copywriter",
    to: "creative-director", askerTask: "a1", consultTask: "c1",
    question: "Which offer?" }, at("09:00")));
  const ruled = marketingTalkRule(opened, opened.ruler!, "The spring one.",
    at("09:00"));
  if (!ruled.ok) throw new Error(ruled.why);
  let t = ruled.talk;
  for (const who of [t.asker, t.to]) {
    for (let n = 0; n < 3; n += 1) {
      t = marketingTalkUnheard(t, who, at("09:00"));
    }
  }
  return t;
}

describe("two sides due at one tick", () => {
  it("asks the second where the first asking threw, and the first again "
    + "after its gap", async () => {
    const r = await m2aRig();
    const t = mute();
    expect(marketingTalkWakeAt(t)).toBe(at("09:10"));
    expect((await r.ports.store.create(CLIENT, "consult", t)).ok).toBe(true);
    const asked: string[] = [];
    let down = true;
    const pass = (when: string) => marketingTalksWake(r.ports.store, CLIENT,
      when, { consult: async (_c, _t, who) => {
        asked.push(who);
        if (who === "copywriter" && down) throw new Error("line down");
      } });
    const first = await pass(at("09:10"));
    expect(asked).toEqual(["copywriter", "creative-director"]);
    expect(first.failed).toHaveLength(1);
    down = false;
    // a failed asking waits its gap like any other
    await pass(at("09:11"));
    expect(asked.slice(2)).toEqual([]);
    await pass(at("09:59"));
    expect(asked.slice(2)).toEqual([]);
    await pass(at("10:00"));
    expect(asked.slice(2)).toEqual(["copywriter", "creative-director"]);
  });
});
