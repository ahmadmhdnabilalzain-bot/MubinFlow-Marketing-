// The engine and tools roads with the same seats, for the cases that must
// be alike on all four roads. Driven as tools/talk-clock-property.test.mjs
// drives them.
import {
  marketingTalkForced, marketingTalkOpen, marketingTalkUp,
  marketingTalkWake, marketingTalkWakeAt, type MarketingTalk,
} from "@payroll/engine/marketing";
import { pointed, pointedSeats }
  from "../../../../../tools/lib/points-testkit.mjs";
// @ts-expect-error the tools module ships no declarations
import { unfinished } from "../../../../../tools/lib/talk-unfinished.mjs";
import { iso, type Road, type World }
  from "../../../../../tools/lib/talk-clock-kit.mjs";
import { ASKER, MAKER } from "./talk-clock-roads";

const talk = () => marketingTalkForced(marketingTalkOpen({ id: "o1:film",
  client: "demo", channel: "consult", opener: ASKER, to: MAKER,
  question: "The light is cold." }, iso(0)));
const role = (who: string) => (who === ASKER ? "asker" : "maker");
const seat = (w: World) => ({
  rule: async () => w.call("ruler").words,
  have: async (who: string) => {
    const got = w.call(role(who));
    return { confirmed: got.yes, words: got.words };
  },
});
const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

export async function engineRoad(w: World, start?: MarketingTalk) {
  let t: MarketingTalk = start ?? talk();
  const seats = pointedSeats(seat(w)) as never;
  const road: Road = { talk: async () => t, tick: async (min) => {
    t = copy(t);
    if (min > 0 || start) {
      const due = marketingTalkWakeAt(t);
      if (!due || due > iso(min)) return;
      t = marketingTalkWake(t, iso(min)).talk;
    }
    try {
      t = await marketingTalkUp(t, seats, () => iso(min),
        (kept) => { t = kept; });
    } catch { /* kept as filed */ }
  } };
  return road;
}

export async function toolsRoad(w: World, start?: MarketingTalk) {
  let talks = [start ?? talk()];
  const s = seat(w);
  const road: Road = { talk: async () => talks[0]!, tick: async (min) => {
    const now = copy(talks);
    // what is saved is what the next pass reads; a dead process saves none
    const save = () => { if (!w.seen.dead) talks = copy(now); };
    try {
      await unfinished({ talks: now, save, on: { approvals: [] },
        order: "o1",
        matter: "film", at: () => iso(min), material: () => "The film.",
        rule: async () => pointed("ruling",
          { stands: true, words: await s.rule() }),
        have: async (who: string) => pointed("receipt", await s.have(who)),
      } as never);
    } catch { /* held or a seat broke: the talk is kept */ }
  } };
  return road;
}
