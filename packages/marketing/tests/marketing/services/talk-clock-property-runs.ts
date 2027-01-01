// One seeded run of a store road under every rule of the clock; every
// other seed with the process dying inside a call. Some seeds make the
// asker repeat itself beside a new question, in either order, and some
// start refused then ruled again; half have passes 10 to 25 minutes apart.
import {
  check, dice, DAYS, drive, owing, ROLES, runs, world, type Road, type World,
} from "../../../../../tools/lib/talk-clock-kit.mjs";
import { asksNewThenRepeats, refusedThenRuled }
  from "./talk-clock-history";
import { ROADS } from "./talk-clock-roads";
import type { MarketingTalkTurn }
  from "../../../../engine/src/marketing/talk-asked";

/** A repeat, then something new, then the repeat once more. */
const MIXES = ["same", "same", "new", "same", "new", "yes"];

const APART = [10, 10, 13, 17, 25];
/** The longest gap and two of the widest passes: the kit's own bound is
 * for passes of ten, and a new question's wait runs from the question. */
const LATE = 360 + 2 * 25;

function waiting(w: World, owed: { min: number; who: string[] }[]) {
  const out: string[] = [];
  for (const who of ROLES) {
    const times = new Set(w.seen.calls.filter((c) => c.who === who)
      .map((c) => c.at));
    let last = 0;
    for (const s of owed) {
      if (times.has(s.min) || !s.who.includes(who)) last = s.min;
      if (s.min - last > LATE) {
        out.push(`${who} left waiting: last called at ${last}, now ${s.min}`);
        break;
      }
    }
  }
  return out;
}

/** The kit's drive with passes unevenly apart: its own steps by ten. */
async function uneven(w: World, road: Road, seed: number) {
  const roll = dice(seed + 104_729);
  const owed = [], bad: string[] = [], cuts: number[] = [];
  const start = await road.talk();
  let ruler = start.ruler, from = 0;
  let rulings = start.turns
    .filter((y: MarketingTalkTurn) => y.kind === "ruling").length;
  for (let min = 0; min <= DAYS * 1440; min += APART[roll(5)]!) {
    Object.assign(w.seen, { at: min, dead: false });
    await road.tick(min);
    w.seen.dead = false;
    const t = await road.talk();
    const ruled = t.turns
      .filter((y: MarketingTalkTurn) => y.kind === "ruling").length;
    if (t.ruler !== ruler) {
      const mute = w.seen.calls.slice(from)
        .filter((c) => c.who === "ruler" && c.did === "mute");
      const n = new Set(mute.map((c) => c.at)).size;
      if (n < 4) bad.push(`handed up at ${min} after ${n} silences`);
      cuts.push(min);
      [ruler, from] = [t.ruler, w.seen.calls.length];
    }
    if (ruled !== rulings) [rulings, from] = [ruled, w.seen.calls.length];
    owed.push({ min, who: owing(t) });
    if (t.state === "confirmed") {
      const yes = t.turns.filter((y: MarketingTalkTurn) => y.kind === "confirm")
        .map((y: MarketingTalkTurn) => y.by);
      if (!(t.ruler ? [t.asker, t.to] : [t.asker])
        .every((s) => yes.includes(s))) bad.push("ended without both yes");
      break;
    }
  }
  check(w, [], bad, cuts);
  return { owed, bad: [...bad, ...waiting(w, owed)] };
}

// A run that starts from a history gives its ruler words: the kit counts
// the history's rulings as new at the first pass, and so would leave a
// silence there out of its count to the hand-up.
export const sweep = (road: keyof typeof ROADS, from: number, to: number) =>
  runs(from, to, async (seed) => {
    const mixed = seed % 5 === 3, refused = seed % 5 === 4;
    const fixed = seed % 5 === 1 ? { asker: MIXES }
      : mixed || refused ? { ruler: "yes" } : {};
    const w = world(seed, fixed, seed % 2 === 0);
    const history = mixed ? asksNewThenRepeats
      : refused ? refusedThenRuled : undefined;
    const start = history && history(
      await (await ROADS[road](world(seed))).talk());
    const at = await ROADS[road](w, start);
    return (Math.floor(seed / 2) % 2 === 1
      ? await uneven(w, at, seed) : await drive(w, at)).bad;
  });
