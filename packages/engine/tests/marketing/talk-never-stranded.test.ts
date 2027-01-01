// Every open talk has a next time on the clock or waits for a person,
// whatever its seats do (LEDGER 5dg): random talks with repeats, questions
// after a yes, several rulings in one pass, silence and failing calls.
import { pointed, pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkCalled, marketingTalkCallEnded, marketingTalkConfirm,
  marketingTalkDue, marketingTalkEnded, marketingTalkFile,
  marketingTalkForced, marketingTalkNeedsPerson, marketingTalkRead,
  marketingTalkRule, marketingTalkSides,
  marketingTalkOpen, marketingTalkUp,
  marketingTalkWake, marketingTalkWakeAt,
  type MarketingTalk, type MarketingTalkSeats,
} from "../../src/marketing";
import { marketingTalkRefusalHolds }
  from "../../src/marketing/talk-calls";

const T0 = Date.parse("2027-01-01T09:00:00.000Z");
const iso = (min: number) => new Date(T0 + min * 60_000).toISOString();
const ASKER = "quality-reviewer", MAKER = "generation-specialist";

/** A seeded draw, so a failing talk can be run again by its number. */
function dice(seed: number) {
  let n = seed * 2654435761 % 2147483647 || 1;
  return <T>(of: T[]): T => {
    n = n * 48271 % 2147483647;
    return of[n % of.length]!;
  };
}

/** Mostly willing to have a ruling, and mostly full of questions about
 * the work: what takes a talk past its rounds. */
function seats(pick: ReturnType<typeof dice>) {
  let asked = 0;
  // each talk leans its own way, so quiet and talkative ones both occur
  const odd = pick([1, 2, 3]);
  const yes = { yes: true, words: "Kept." };
  const no = () => pick([{ yes: false, words: "How warm?" },
    { yes: false, words: `Question ${asked += 1}?` }]);
  const say = (usual: () => { yes: boolean; words: string }) => {
    const rare = pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) < odd;
    if (!rare) return usual();
    const got = pick([yes, no(), { yes: true, words: " " }, null]);
    if (got === null) throw new Error("the service failed");
    return got;
  };
  const eng = pointedSeats({ rule: async () => "Keep it warm.",
    have: async () => {
      const got = say(() => yes);
      return { confirmed: got.yes, words: got.words };
    } }) as MarketingTalkSeats;
  eng.rule = async () => {
    // a manager that keeps its words keeps the asker's yes with them
    const words = odd === 1 ? "Warm the light." : `Warmer ${asked += 1}.`;
    return pointed("ruling", { stands: false, words }) as never;
  };
  eng.take = async () => {
    const got = say(no);
    return { takes: got.yes, words: got.words } as never;
  };
  return eng;
}

/** A maker that took the ruling owes the work itself: the road's own run
 * does it, not the clock. */
const taken = (t: MarketingTalk) => {
  const ruled = t.turns.map((x) => x.kind).lastIndexOf("ruling");
  return t.turns.slice(ruled + 1)
    .some((x) => x.text.startsWith("Takes the ruling:"));
};

/** Closed: confirmed with nothing left to act on. */
const open = (t: MarketingTalk) => t.state !== "confirmed"
  || (marketingTalkDue(t) && !taken(t));

/** A person has it: a refusal. A silence is never that: the clock comes
 * back to it. */
const person = marketingTalkRefusalHolds;

async function walk(seed: number) {
  const pick = dice(seed);
  const eng = seats(pick);
  let t = marketingTalkForced(marketingTalkOpen({ id: "t1",
    client: "demo", channel: "consult", opener: ASKER, to: MAKER,
    question: "The light is cold." }, iso(0)));
  let min = 0;
  for (let step = 0; step < 60 && open(t); step += 1) {
    const due = marketingTalkWakeAt(t);
    if (due !== undefined && due <= iso(min)) {
      t = marketingTalkWake(t, iso(min)).talk;
    }
    try {
      t = marketingTalkEnded(await marketingTalkUp(t, eng, () => iso(min),
        (x) => { t = x; }), iso(min));
    } catch { /* the talk is kept for its time */ }
    const next = marketingTalkWakeAt(t);
    const where = `talk ${seed}, step ${step}, minute ${min}: `
      + t.turns.slice(-3).map((x) => `${x.by} ${x.text}`).join(" | ");
    if (open(t)) {
      expect(next !== undefined || person(t), where).toBe(true);
    }
    min = next !== undefined && pick([true, false])
      ? Math.max(min + 1, (Date.parse(next) - T0) / 60_000)
      : min + pick([1, 10, 60, 400]);
  }
}

/** Past its rounds the maker asks: new each time, or the same again. */
async function asking(words: (n: number) => string) {
  let n = 0, min = 0;
  const eng = pointedSeats({ rule: async () => "Keep it warm.",
    have: async () => ({ confirmed: true, words: "Kept." }) }) as
    MarketingTalkSeats;
  eng.rule = async () => pointed("ruling",
    { stands: false, words: "Warm the key light." }) as never;
  eng.take = async () => ({ takes: false, words: words(n += 1) }) as never;
  let t = marketingTalkForced(marketingTalkOpen({ id: "t1",
    client: "demo", channel: "consult", opener: ASKER, to: MAKER,
    question: "The light is cold." }, iso(0)));
  const asked: number[] = [];
  for (; min <= 5 * 1440; min += 10) {
    const due = marketingTalkWakeAt(t);
    if (min > 0 && (!due || due > iso(min))) continue;
    if (min > 0) t = marketingTalkWake(t, iso(min)).talk;
    const had = n;
    t = marketingTalkEnded(await marketingTalkUp(t, eng, () => iso(min),
      (x) => { t = x; }), iso(min));
    if (n > had) asked.push(min);
  }
  return { t, asked };
}

describe("no open talk is left with nobody to be asked", () => {
  it.each([["new", (n: number) => `Question ${n}?`],
    ["the same", () => "How warm?"]])(
    "comes back to a maker with %s questions, ever wider", async (_, w) => {
      const { t, asked } = await asking(w);
      expect(marketingTalkWakeAt(t)).toBeDefined();
      const gaps = asked.slice(1).map((m, i) => m - asked[i]!);
      expect(gaps.slice(-4)).toEqual([360, 360, 360, 360]);
      expect(asked.length).toBeLessThan(30);
    });

  it("holds over random talks", async () => {
    for (let seed = 1; seed <= 600; seed += 1) await walk(seed);
  }, 120_000);
});

// pairs whose checker is below the ruler, is the ruler, or is the top
const PAIRS = [["copywriter", "graphic-designer"],
  ["quality-reviewer", "generation-specialist"],
  ["managing-director", "generation-specialist"]] as const;

/** A ruling that does not stand, had by both, its new version filed. */
function versionFiled(pick: ReturnType<typeof dice>) {
  const [opener, to] = pick([...PAIRS]);
  let t = marketingTalkForced(marketingTalkOpen({ id: "t1",
    client: "demo", channel: "consult", opener, to,
    question: "The light is cold." }, iso(0)));
  const ok = (m: ReturnType<typeof marketingTalkFile>) => {
    if (!m.ok) throw new Error(m.why);
    return m.talk;
  };
  t = ok(marketingTalkRule(t, t.ruler!, "Warm it.", iso(0), false));
  for (const side of marketingTalkSides(t)) {
    t = ok(marketingTalkConfirm(t, side, "I have it.", iso(0)));
  }
  return ok(marketingTalkFile(t, "version 2", iso(0)));
}

/** The checker says nothing ever again; whoever else is asked to read is
 * silent, breaks, passes the work or sends it back. */
async function unchecked(seed: number) {
  const pick = dice(seed);
  let t = versionFiled(pick);
  const odd = pick([["silent"], ["silent", "failed"],
    ["silent", "silent", "yes"], ["silent", "failed", "no", "yes"]]);
  let min = 0, held = 0;
  // a few askings past its row, so that a late reader may still end it
  for (let step = 0; step < 80 && held < 6 && !t.acted; step += 1) {
    if (marketingTalkNeedsPerson(t)) held += 1;
    const due = marketingTalkWakeAt(t);
    const where = `talk ${seed}, step ${step}, minute ${min}`;
    expect(due !== undefined || marketingTalkNeedsPerson(t), where)
      .toBe(true);
    if (due === undefined) break;
    min = Math.max(min + 1, (Date.parse(due) - T0) / 60_000);
    const wake = marketingTalkWake(t, iso(min));
    t = wake.talk;
    for (const who of wake.all) {
      if (t.acted) break;
      t = marketingTalkCalled(t, who, "yes", iso(min));
      const got = who === t.asker || who === t.to ? "silent" : pick(odd);
      if (got === "silent" || got === "failed") {
        t = marketingTalkCallEnded(t, who, got);
        continue;
      }
      const m = marketingTalkRead(t, who, got === "yes", "Read.", iso(min));
      t = marketingTalkCallEnded(m.ok ? m.talk : t, who, "answered");
      // sent back: the maker files again, and the checker is first again
      const again = m.ok && got === "no"
        && marketingTalkFile(t, "another", iso(min));
      if (again && again.ok) t = again.talk;
    }
  }
  return t;
}

describe("a checker silent for good after a filed version", () => {
  it.each([1, 201, 401])(
    "ends acted on or with a person's row, talks %s on", async (first) => {
      const ends = { acted: 0, row: 0, stranded: [] as number[] };
      for (let seed = first; seed < first + 200; seed += 1) {
        const t = await unchecked(seed);
        if (t.acted) ends.acted += 1;
        else if (marketingTalkNeedsPerson(t)) ends.row += 1;
        else ends.stranded.push(seed);
      }
      expect(ends.stranded).toEqual([]);
      expect(Math.min(ends.acted, ends.row)).toBeGreaterThan(15);
    }, 120_000);
});
