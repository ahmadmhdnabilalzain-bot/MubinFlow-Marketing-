// "Does not stand" is lifted only by the manager's own words taking it
// back, asked as a question of its own: never by a "stands" given to
// another question, by silence or by a reply that is not that answer.
import { pointedSeats }
  from "../../../../tools/lib/points-testkit.mjs";
import { describe, expect, it } from "vitest";
import {
  marketingTalkConfirm, marketingTalkDue, marketingTalkJudged,
  marketingTalkMemory, marketingTalkNeedsPerson, marketingTalkTakeBackOwed,
  type MarketingTalk, type MarketingTalkSeats,
} from "../../src/marketing";

const AT = "2026-12-06T09:00:00.000Z";
const v = { id: "t1", client: "c1", channel: "floor-judge" as const,
  opener: "creative-director", answerer: "web-developer",
  open: "a figure is wrong", at: AT };

/** The manager cuts the figure, the maker asks, the manager "stands". */
function seats(back?: () => unknown) {
  let rulings = 0, asked = 0, taken = 0;
  const questions: string[] = [], confirmedWhileOwed: string[] = [];
  const s: MarketingTalkSeats = pointedSeats({
    rule: async () => (rulings += 1) === 1
      ? { stands: false, words: "Cut the figure." }
      : { stands: true, words: "It stands." },
    have: async (who, t) => {
      if (marketingTalkTakeBackOwed(t)) confirmedWhileOwed.push(who);
      return who === "web-developer" && (asked += 1) === 1
        ? { confirmed: false, words: "Which figure?" }
        : { confirmed: true, words: `${who} has it.` };
    },
    ...(back ? { takeBack: async (_t: MarketingTalk, q: string) => {
      questions.push(q);
      return back();
    } } : {}),
    // the maker taking the ruling on as work: it buys
    take: async () => {
      taken += 1;
      return { takes: true, words: "I cut it." };
    },
  });
  return { s, questions, confirmedWhileOwed, taken: () => taken };
}

/** Three noes send the matter up, where the seats take it on. */
async function judged(s: MarketingTalkSeats) {
  const shelf = marketingTalkMemory();
  await marketingTalkJudged(shelf, { ...v, handed: "v1" });
  for (const x of ["v2", "v3"]) {
    await marketingTalkJudged(shelf, { ...v, mended: x });
  }
  // one asking a pass: a pass at 0 and at each time a seat is due again
  for (const min of [0, 10, 60]) {
    const now = new Date(Date.parse(AT) + min * 60_000).toISOString();
    await marketingTalkJudged(shelf, { ...v, at: now, mended: "v4" }, s)
      .catch(() => undefined);
  }
  return { t: (await shelf.get(v.id))! };
}

describe("a ruling that does not stand", () => {
  it("is not lifted by a \"stands\" given to a question", async () => {
    const x = seats(() => '{"takeBack": false, "words": "Cut it."}');
    const { t } = await judged(x.s);
    expect(x.questions).toHaveLength(1);
    for (const part of ["Cut the figure.", "It stands.", "take"]) {
      expect(x.questions[0]).toContain(part);
    }
    expect(t).toMatchObject({ state: "confirmed", stands: false });
    expect(marketingTalkDue(t)).toBe(true);
    expect(t.turns.filter((u) => u.kind === "ruling").at(-1)!.text)
      .toContain("Cut the figure.");
    expect(x.confirmedWhileOwed).toEqual([]);
  });
  it("is lifted by the manager's own take-back", async () => {
    const x = seats(() => '{"takeBack": true, "words": "I take it back."}');
    const { t } = await judged(x.s);
    expect(t).toMatchObject({ state: "confirmed", stands: true });
  });
  it.each(["{}", "{\"error\":\"I cannot\"}", "",
    "{\"takeBack\":\"true\",\"words\":\"yes\"}",
    "{\"takeBack\":true,\"words\":\" \"}",
    "{\"stands\":true,\"words\":\"It stands.\"}"])(
    "is held, unconfirmed, on the reply %j", async (reply) => {
      const x = seats(() => reply);
      const { t } = await judged(x.s);
      expect(t.state).not.toBe("confirmed");
      expect(t.stands).toBe(false);
      expect(marketingTalkTakeBackOwed(t)).toBe(true);
      expect(marketingTalkNeedsPerson(t)).toBe(true);
      expect(x.questions).toHaveLength(3);
      // nothing is made or bought while the question is open
      expect(x.taken()).toBe(0);
      for (const who of ["creative-director", "web-developer",
        t.ruler!]) {
        expect(marketingTalkConfirm(t, who, "yes", AT).ok).toBe(false);
      }
    });
  it("is held where no seat asks the take-back", async () => {
    const { t } = await judged(seats().s);
    expect(t).toMatchObject({ stands: false });
    expect(t.state).not.toBe("confirmed");
    expect(marketingTalkNeedsPerson(t)).toBe(true);
  });
});
