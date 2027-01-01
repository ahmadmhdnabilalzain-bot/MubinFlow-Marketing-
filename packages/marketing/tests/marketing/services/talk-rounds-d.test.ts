// Share D, the team road: a no after a ruling is ruled on again, three
// rulings at most; a silent seat gets three askings in all; then the talk
// is held, no seat is called, and the account manager is told once.
import { describe, expect, it } from "vitest";
import { marketingTalkDue } from "@payroll/engine/marketing";
import {
  marketingMemoryStore, marketingTalkHold, marketingTeamTalkId,
  marketingTeamTalkOpen, type MarketingTeamSeats,
} from "../../../src/marketing";
import { marketingTeamTalkRun, dueTimes }
  from "./pointed-host";

const CLIENT = "cafe", NOW = "2026-12-25T08:00:00Z";
const KEY = "cafe/launch/J1", ID = marketingTeamTalkId(CLIENT, KEY, NOW);
const tick = dueTimes(NOW);
const RAISER = "operations-manager", DECIDER = "account-manager";
const ABOVE = "managing-director";
type Store = ReturnType<typeof marketingMemoryStore>;

async function opened() {
  const s = marketingMemoryStore();
  await marketingTeamTalkOpen(s, { client: CLIENT, key: KEY, filed: NOW,
    raiser: RAISER, decider: DECIDER, matter: "launch-stuck: it failed",
    words: "I try it again", fact: "the launch is tried", now: NOW });
  return s;
}
const talk = async (s: Store) => {
  const t = await s.get(CLIENT, "consult", ID);
  if (!t.ok) throw new Error(t.message);
  return t.record;
};
const by = async (s: Store, kind: string) => (await talk(s)).turns!
  .filter((x) => x.kind === kind).map((x) => x.by);
const alarms = async (s: Store) => {
  const l = await s.list(CLIENT, "alarm", () => true);
  if (!l.ok) throw new Error(l.message);
  return l.records.map((x) => x.record.kind);
};

type How = { silent?: string[]; no?: string[];
  stands?: boolean | null; fact?: string | null };
function seats(how: How = {}) {
  const asked: string[] = [];
  const mute = (act: string, seat: string) => {
    asked.push(`${act}:${seat}`);
    return how.silent?.includes(seat);
  };
  const of: MarketingTeamSeats = {
    async decide(t, seat) {
      if (mute("decide", seat)) return null;
      const stands = how.stands === null ? undefined : how.stands ?? true;
      return { words: "My ruling.",
        ...how.fact === null ? {} : { fact: "the matter is held" },
        ...t.ruler && stands !== undefined ? { stands } : {} };
    },
    async confirm(_t, seat) {
      if (mute("confirm", seat)) return null;
      // a new question each time: the same one again rests (5df)
      return { settled: !how.no?.includes(seat),
        words: `As I see it, point ${asked.length}.` };
    } };
  return { of, asked };
}
/** `when`: the time of each look; a silent seat's need it to pass. */
const turns = async (s: Store, x: MarketingTeamSeats, n: number,
  when: (s: Store) => string = () => NOW) => {
  for (let i = 0; i < n; i += 1) {
    await marketingTeamTalkRun(s, CLIENT, x, when(s));
  }
};
const count = (a: string[], one: string) => a.filter((x) => x === one).length;

describe("team-queue: a silent seat", () => {
  it("is asked three times in all, then held; told once", async () => {
    const s = await opened();
    const x = seats({ silent: [RAISER] });
    await turns(s, x.of, 10, tick);
    expect(x.asked).toEqual(Array<string>(3).fill(`confirm:${RAISER}`));
    expect((await talk(s)).state).toBe("answered");
    expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
    expect(await alarms(s)).toEqual(["talk-held"]);
  });
  it("as the answering seat is held too: no one is ruled over it",
    async () => {
      const s = await opened();
      const x = seats({ silent: [DECIDER], no: [RAISER] });
      await turns(s, x.of, 10, tick);
      expect(count(x.asked, `decide:${DECIDER}`)).toBe(3);
      expect((await talk(s)).ruler).toBeUndefined();
      expect(await alarms(s)).toEqual(["talk-held"]);
    });
});

describe("team-queue: a no after a ruling", () => {
  it("is ruled on again, three rulings at most, then held", async () => {
    const s = await opened();
    const x = seats({ no: [RAISER] });
    await turns(s, x.of, 10);
    expect(await by(s, "ruling")).toEqual(Array<string>(3).fill(ABOVE));
    expect(count(x.asked, `decide:${ABOVE}`)).toBe(3);
    const before = x.asked.length;
    await turns(s, x.of, 3);
    expect(x.asked).toHaveLength(before);
    expect((await talk(s)).state).not.toBe("confirmed");
    expect(await alarms(s)).toEqual(["talk-held"]);
  });
});

describe("team-queue: whether the ruled work stands", () => {
  const ruled = async (how: How) => {
    const s = await opened();
    await turns(s, seats({ no: [RAISER] }).of, 0);
    let first = true;
    const x = seats(how);
    await turns(s, { ...x.of, async confirm(t, seat) {
      // one no before the ruling takes the talk up; then as `how` says
      if (t.ruler === undefined) return { settled: false, words: "Open." };
      first = false;
      return x.of.confirm(t, seat);
    } }, 4, tick);
    return { s, x, first };
  };
  it("is not filed without the flag, asked once a pass", async () => {
    const { s, x } = await ruled({ stands: null });
    expect(await by(s, "ruling")).toEqual([]);
    // at 0, 10 and 60 minutes, and by no pass in between
    expect(count(x.asked, `decide:${ABOVE}`)).toBe(3);
    expect(await alarms(s)).toEqual(["talk-held"]);
  });
  it("is acted where the ruling carried the act out", async () => {
    const { s } = await ruled({ stands: false });
    const t = await talk(s);
    expect([t.state, t.stands]).toEqual(["confirmed", false]);
    expect(marketingTalkDue(t)).toBe(false);
  });
  it("stays due and is told where nothing was done", async () => {
    const { s } = await ruled({ stands: false, fact: null });
    expect(marketingTalkDue(await talk(s))).toBe(true);
    expect(await alarms(s)).toEqual(["talk-held"]);
  });
});

describe("team-queue: a \"stands\" after \"does not stand\"", () => {
  it.each([[false, false], [true, true]])(
    "is put to the manager as a take-back (%s)", async (back, stands) => {
      const s = await opened();
      let rulings = 0, noes = 0;
      const asked: string[] = [];
      const of: MarketingTeamSeats = {
        decide: async (t) => ({ words: "My ruling.",
          ...t.ruler ? { stands: (rulings += 1) > 1 } : {} }),
        confirm: async (t, seat) => ({ words: "As I see it.",
          settled: seat === RAISER && t.ruler === undefined ? false
            : !(seat === RAISER && (noes += 1) === 1) }),
        takeBack: async (_t, q) => {
          asked.push(q);
          return { takeBack: back, words: "Said." };
        } };
      await turns(s, of, 12, tick);
      expect(asked).toHaveLength(1);
      expect(await talk(s)).toMatchObject({ stands, state: "confirmed" });
    });
});

describe("team-queue: words that are none", () => {
  it.each(["-", "{}", "true", "null", "…"])(
    "are an unanswered ask on the clock: %s", async (words) => {
      const s = await opened();
      const of: MarketingTeamSeats = {
        decide: async () => ({ words }),
        confirm: async () => ({ settled: true, words }) };
      await turns(s, of, 10, tick);
      expect((await talk(s)).state).toBe("answered");
      expect(await by(s, "confirm")).toEqual([]);
      expect(await alarms(s)).toEqual(["talk-held"]);
    });
});
