// A ruled talk closes only on both sides' yes to the words in force, and
// new rulings never get a side asked outside its waits.
import { pointedSeats } from "../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkConfirm, marketingTalkForced, marketingTalkOpen,
  marketingTalkRule, marketingTalkRuledAgain, marketingTalkSides,
  marketingTalkWaits,
  marketingTalkUp, marketingTalkWake, marketingTalkWakeAt,
  type MarketingTalk, type MarketingTalkSeats,
} from "../../src/marketing";

const T0 = Date.parse("2027-01-01T09:00:00.000Z");
const iso = (min: number) => new Date(T0 + min * 60_000).toISOString();
const ASKER = "quality-reviewer";
const MAKER = "generation-specialist";
const opened = () => marketingTalkForced(marketingTalkOpen({ id: "t1",
  client: "demo", channel: "consult", opener: ASKER, to: MAKER,
  question: "The light is cold." }, iso(0)));

type Seats = Pick<MarketingTalkSeats, "rule" | "have">;

/** One run of the talk at `min`; a held or silent seat ends it. */
async function pass(was: MarketingTalk, seats: Seats, min: number) {
  const due = marketingTalkWakeAt(was);
  let t = due !== undefined && due <= iso(min)
    ? marketingTalkWake(was, iso(min)).talk : was;
  try {
    t = await marketingTalkUp(t, pointedSeats(seats), () => iso(min),
      (x) => { t = x; });
  } catch { /* the talk is kept for its time */ }
  return t;
}

describe("a side that keeps asking new questions", () => {
  it("gets neither side asked outside its waits", async () => {
    const calls: Record<string, number[]> = { [ASKER]: [], [MAKER]: [] };
    let at = 0, rulings = 0, t = opened();
    const seats: Seats = {
      rule: async () => `Keep it warm, ${rulings += 1}.`,
      have: async (who) => {
        calls[who]!.push(at);
        return who === ASKER
          ? { confirmed: false, words: `Question ${calls[who]!.length}?` }
          : { confirmed: true, words: "Kept." };
      } };
    for (let n = 0; n < 10; n += 1) {
      at = n * 10;
      t = await pass(t, seats, at);
    }
    expect(t.state).not.toBe("confirmed");
    for (const who of [ASKER, MAKER]) {
      const per = new Map<number, number>();
      calls[who]!.forEach((m) => per.set(m, (per.get(m) ?? 0) + 1));
      // three rulings at once on the first run, then the longer waits
      expect(per.get(0)).toBeLessThanOrEqual(3);
      expect([...per].filter(([m, k]) => m > 0 && k > 1)).toEqual([]);
      expect(calls[who]!.length).toBeLessThanOrEqual(6);
    }
    // the maker is asked on every ruling it was given the time for
    expect(calls[MAKER]!.length).toBeGreaterThanOrEqual(3);
  });
});

describe("the same words ruled again over both yeses", () => {
  it("leaves no talk open with nobody owing", () => {
    let t = opened();
    const move = (m: { ok: boolean; talk?: MarketingTalk }) => {
      expect(m.ok).toBe(true);
      t = m.talk!;
    };
    move(marketingTalkRule(t, t.ruler!, "Warm it.", iso(0), false));
    for (const who of [ASKER, MAKER]) {
      move(marketingTalkConfirm(t, who, "Kept.", iso(1)));
    }
    move(marketingTalkRuledAgain(t, t.ruler!, "Warm it.", iso(2), false));
    expect(marketingTalkWaits(t)).toEqual([]);
    expect(t.state).toBe("confirmed");
    // other words ask both again
    move(marketingTalkRuledAgain(t, t.ruler!, "Cool it.", iso(3), false));
    expect(marketingTalkWaits(t)).toEqual([ASKER, MAKER]);
    expect(t.state).toBe("answered");
  });
});

/** A small repeatable random number maker. */
const dice = (seed: number) => {
  let s = seed + 1;
  return (n: number) => {
    s = (s * 48_271) % 2_147_483_647;
    return s % n;
  };
};

const RULINGS = ["Say the hour.", "Say the price.", "Say both."];

/** The words ruled that `side` last said yes to. */
function yesTo(t: MarketingTalk, side: string) {
  const at = t.turns.map((x) => x.by === side && x.kind === "confirm")
    .lastIndexOf(true);
  return ruled(t.turns.slice(0, Math.max(at, 0)));
}

/** The last words ruled among `turns`. */
const ruled = (turns: MarketingTalk["turns"]) =>
  turns.filter((x) => x.kind === "ruling").at(-1)?.text;

async function walk(seed: number) {
  const roll = dice(seed);
  let t = opened(), min = 0;
  const seats: Seats = {
    rule: async () => RULINGS[roll(3)]!,
    have: async () => [
      { confirmed: true, words: "Kept." },
      { confirmed: false, words: "Still cold." },
      { confirmed: false, words: `Question ${roll(50)}?` },
      { confirmed: false, words: "" },
    ][roll(4)]! };
  for (let n = 0; n < 40 && t.state !== "confirmed"; n += 1) {
    min += [10, 60, 360, 720][roll(4)]!;
    t = await pass(t, seats, min);
  }
  return t;
}

describe("a side that asks about a ruling it had said yes to", () => {
  it("is asked again, though the manager answers in the same words",
    async () => {
      const ruledT = await pass(opened(), {
        rule: async () => "Say the hour.",
        have: async () => ({ confirmed: true, words: "Kept." }) }, 0);
      expect(marketingTalkSides(ruledT)).toEqual([]);
      const asking = { ...ruledT, state: "answered" as const, turns: [
        ...ruledT.turns,
        { ...ruledT.turns.at(-1)!, by: MAKER as typeof ruledT.asker,
          kind: "event" as const,
          text: "Asks about the ruling: Which hour?" },
        { ...ruledT.turns.filter((x) => x.kind === "ruling").at(-1)!,
          at: iso(1) }] };
      expect(marketingTalkSides(asking)).toEqual([MAKER]);
    });
});

describe("two hundred random talks", () => {
  it("close none without both yeses to the words in force", async () => {
    let closed = 0;
    const bad: number[] = [];
    for (let seed = 0; seed < 200; seed += 1) {
      const t = await walk(seed);
      const last = ruled(t.turns);
      if (t.state !== "confirmed" || !last) continue;
      closed += 1;
      if ([ASKER, MAKER].some((s) => yesTo(t, s) !== last)) bad.push(seed);
    }
    expect(bad).toEqual([]);
    expect(closed).toBeGreaterThan(50);
  }, 120_000);
});
