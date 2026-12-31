// Share D: a seat that gives nothing. Its talk stays open and delivery
// held; nobody's silence or absence is a confirmation.
import { describe, expect, it } from "vitest";
import { marketingSeatsAbove } from "@payroll/contract";
import {
  marketingMemoryStore, marketingTalkHold, marketingTeamTalkId,
  marketingTeamTalkOpen, MarketingTeamActFailed,
  type MarketingTeamSeats,
} from "../../../src/marketing";
import { marketingTeamTalkRun, dueTimes }
  from "./pointed-host";

const CLIENT = "cafe", NOW = "2026-12-25T08:00:00Z";
const KEY = "cafe/launch/J1", ID = marketingTeamTalkId(CLIENT, KEY, NOW);
const tick = dueTimes(NOW);
const RAISER = "operations-manager", DECIDER = "account-manager";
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

/** `silent` cannot be asked; the others answer, and say `settled`. */
function seats(silent: string[], settled = true) {
  const asked: string[] = [];
  const call = (act: string, seat: string) => {
    asked.push(`${act}:${seat}`);
    if (silent.includes(seat)) throw new Error(`no seat for ${seat}`);
  };
  const of: MarketingTeamSeats = {
    async decide(t, seat) {
      call("decide", seat);
      return { words: "again", fact: "done",
        ...t.ruler ? { stands: true } : {} };
    },
    async confirm(_t, seat) {
      call("confirm", seat);
      return { settled, words: "as I see it" };
    } };
  return { of, asked };
}
const turns = async (s: Store, x: MarketingTeamSeats, n: number) => {
  for (let i = 0; i < n; i += 1) {
    await marketingTeamTalkRun(s, CLIENT, x, tick(s));
  }
};

describe("team-queue: a seat that gives nothing", () => {
  it("opener silent: held, never confirmed, not asked again", async () => {
    const s = await opened();
    await turns(s, seats([RAISER]).of, 10);
    expect((await talk(s)).state).toBe("answered");
    expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
    const back = seats([]);
    await turns(s, back.of, 2);
    expect(back.asked).toEqual([]);
    expect(await by(s, "confirm")).toEqual([]);
  });
  it("asks the other side after a ruling though one is silent",
    async () => {
      const s = await opened();
      // ruled on, and neither side has yet said it has the ruling
      const x = seats([], false);
      await turns(s, { ...x.of, async confirm(t, seat) {
        return t.ruler ? null : x.of.confirm(t, seat);
      } }, 1);
      await turns(s, seats([RAISER]).of, 1);
      expect(await by(s, "confirm")).toEqual([DECIDER]);
      expect((await talk(s)).state).not.toBe("confirmed");
    });
  it("a silent ruler leaves it open: nobody rules over the ruling seat",
    async () => {
      const s = await opened();
      const above = marketingSeatsAbove(DECIDER)[0]!;
      await turns(s, seats([above], false).of, 12);
      expect((await talk(s)).ruler).toBe(above);
      expect((await talk(s)).state).toBe("open");
    });
  it("does not blame a seat when its decision could not be done",
    async () => {
      const s = await opened();
      const x = seats([], false);
      await turns(s, { ...x.of, async decide() {
        throw new MarketingTeamActFailed("the message was not sent");
      } }, 4);
      const t = await talk(s);
      expect([t.state, t.ruler]).toEqual(["open", undefined]);
      expect(t.turns!.some((x) => x.text.includes("no words")))
        .toBe(false);
    });
  it("does not stop the client's other talks", async () => {
    const s = await opened();
    await marketingTeamTalkOpen(s, { client: CLIENT, key: "cafe/two",
      filed: NOW, raiser: "copywriter", decider: DECIDER,
      matter: "comment-unread: nobody could read it", words: "I hold it",
      fact: "held",
      now: NOW });
    await turns(s, seats([RAISER]).of, 1);
    const two = await s.get(CLIENT, "consult",
      marketingTeamTalkId(CLIENT, "cafe/two", NOW));
    expect(two.ok && two.record.state).toBe("confirmed");
  });
  it("after a ruling, a no is never filed as a confirmation",
    async () => {
      const s = await opened();
      // the opener is not satisfied until the talk goes up and is ruled
      await turns(s, seats([], false).of, 1);
      const before = (await talk(s)).turns!;
      expect(before.some((x) => x.kind === "ruling")).toBe(true);
      expect((await talk(s)).state).not.toBe("confirmed");
      expect(await by(s, "confirm")).not.toContain(RAISER);
      await turns(s, seats([], false).of, 1);
      expect((await talk(s)).state).not.toBe("confirmed");
      expect(await marketingTalkHold(s, CLIENT)).toContain(ID);
      expect(await by(s, "confirm")).not.toContain(RAISER);
    });
});
