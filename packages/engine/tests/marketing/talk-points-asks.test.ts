// The manager's take-back is a turn from one agent to another: one that
// lacks a point is sent back with the reasons, and one never whole files
// nothing and says who left out what (org/talk-content.json).
import { describe, expect, it } from "vitest";
import {
  marketingTalkForced, marketingTalkMemory, marketingTalkOpen,
  marketingTalkRule, marketingTalkUp, type MarketingTalk,
} from "../../src/marketing";
import { ALL_POINTS, pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";

const AT = "2026-12-26T09:00:00.000Z";

/** A talk that waits for the take-back answer. */
function owed(): MarketingTalk {
  let t = marketingTalkForced(marketingTalkOpen({ id: "t1", client: "acme",
    channel: "consult", opener: "quality-reviewer",
    to: "generation-specialist", question: "The light is cold." }, AT));
  for (const stands of [false, true]) {
    const m = marketingTalkRule(t, t.ruler!, "Ruled.", AT, stands);
    if (!m.ok) throw new Error(m.why);
    t = m.talk;
    // a no, so that the manager is asked again
    if (!stands) {
      t = { ...t, turns: [...t.turns, { by: t.to, kind: "again",
        text: "Why?", at: AT }] };
    }
  }
  return t;
}

const have = async () => ({ confirmed: true, words: "I have it." });
const BARE = { takeBack: true, words: "It may go on." };

describe("the take-back holds the points", () => {
  it("sends a bare one back and files the whole one", async () => {
    let asked = 0;
    const seats = pointedSeats({ rule: async () => "none", have });
    const t = await marketingTalkUp(owed(), { ...seats,
      takeBack: async () => (asked += 1) === 1 ? BARE
        : { ...BARE, points: ALL_POINTS } }, () => AT,
    marketingTalkMemory().put);
    expect(asked).toBe(2);
    const said = t.turns.map((x) => x.text).join("\n");
    expect(said).toContain(`${t.ruler} was sent back: `);
    expect(said).not.toContain("gave no words");
    expect(t.turns.some((x) => x.points)).toBe(true);
  });

  it("files nothing where it is never whole", async () => {
    const shelf = marketingTalkMemory();
    let last = owed();
    await expect(marketingTalkUp(last, { rule: async () => "none", have,
      takeBack: async () => BARE }, () => AT, (t) => {
      last = t;
      return shelf.put(t);
    })).rejects.toThrow("gave no words");
    const said = last.turns.map((x) => x.text).join("\n");
    expect(said).toContain(`${last.ruler} left out: `);
    expect(said).not.toContain("It may go on.");
  });

  it("asks again on the talk as it stands, not on an older one",
    async () => {
      const shelf = marketingTalkMemory();
      let asked = 0;
      // a road that notes each asking on the talk before it is made
      const t = await marketingTalkUp(owed(), { rule: async () => "none",
        have: pointedSeats({ have }).have!,
        takeBack: async (u) => {
          asked += 1;
          u.turns.push({ by: u.ruler!, kind: "event",
            text: `asking ${asked}`, at: AT });
          await shelf.put(u);
          return asked === 1 ? BARE : { ...BARE, points: ALL_POINTS };
        } }, () => AT, shelf.put);
      const said = t.turns.map((x) => x.text).join("\n");
      expect(said).toMatch(/asking 1[\s\S]*was sent back[\s\S]*asking 2/);
    });
});
