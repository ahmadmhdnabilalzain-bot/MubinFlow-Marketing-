// A run that dies in the middle of a talk: the shelf holds every turn
// made, and the next run goes on from the last one.
import { pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkJudged, type MarketingTalkSeats,
  type MarketingTalkShelf,
} from "../../src/marketing/talk-verdict";
import type { MarketingTalk } from "../../src/marketing/talks";

const AT = "2026-12-25T10:00:00Z";
const LATER = "2026-12-25T10:10:00Z";
/** A shelf as a store keeps it: a copy, never the live object. */
function shelf() {
  const kept = new Map<string, string>();
  const at: MarketingTalkShelf = { claim: () => true,
    get: (id) => (kept.has(id)
      ? JSON.parse(kept.get(id)!) as MarketingTalk : undefined),
    put: (t) => { kept.set(t.id, JSON.stringify(t)); },
  };
  return { at, read: () => JSON.parse(kept.get("t1")!) as MarketingTalk };
}

const verdict = { id: "t1", client: "c1", channel: "floor-judge" as const,
  opener: "creative-director", answerer: "copywriter", open: "too long",
  at: AT };

/** Seats that die at the named call and log the rest. */
function seats(log: string[], die?: string): MarketingTalkSeats {
  const call = async (name: string) => {
    if (name === die) throw new Error("the process stopped");
    log.push(name);
    return `${name}: said`;
  };
  return pointedSeats({ rule: () => call("rule"),
    have: async (who: string) =>
      ({ confirmed: true, words: await call(who) }) });
}

/** The talk refused three times: it has gone up. */
async function gone(s: ReturnType<typeof shelf>, die: string,
  log: string[]) {
  await marketingTalkJudged(s.at, { ...verdict, handed: "v1" });
  for (const v of ["v2", "v3"]) {
    await marketingTalkJudged(s.at, { ...verdict, mended: v });
  }
  await expect(marketingTalkJudged(s.at, { ...verdict, mended: "v4" },
    seats(log, die))).rejects.toThrow("stopped");
}

describe("a talk goes on from its last turn", () => {
  it("stopped between the question and its answer", async () => {
    const s = shelf(), log: string[] = [];
    await gone(s, "rule", log);
    const was = s.read();
    expect(was.ruler).toBeDefined();
    // the call that broke waits its ten minutes
    await marketingTalkJudged(s.at, { ...verdict, at: LATER }, seats(log));
    const t = s.read();
    expect(t.state).toBe("confirmed");
    expect(t.turns.slice(0, was.turns.length)).toEqual(was.turns);
    expect(log.filter((x) => x === "rule")).toHaveLength(1);
  });

  it.each(["creative-director", "copywriter"])(
    "stopped between the ruling and the word of %s", async (who) => {
      const s = shelf(), log: string[] = [];
      await gone(s, who, log);
      const was = s.read();
      expect(was.turns.some((x) => x.kind === "ruling")).toBe(true);
      // the call that broke waits its ten minutes
    await marketingTalkJudged(s.at, { ...verdict, at: LATER }, seats(log));
      const t = s.read();
      expect(t.state).toBe("confirmed");
      expect(t.turns.slice(0, was.turns.length)).toEqual(was.turns);
      for (const name of ["rule", "creative-director", "copywriter"]) {
        expect(log.filter((x) => x === name)).toHaveLength(1);
      }
    });
});
