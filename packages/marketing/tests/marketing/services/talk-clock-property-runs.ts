// One seeded run of a store road under every rule of the clock; every
// other seed with the process dying inside a call. Some seeds make the
// asker repeat itself beside a new question, in either order.
import { drive, runs, world }
  from "../../../../../tools/lib/talk-clock-kit.mjs";
import { asksNewThenRepeats } from "./talk-clock-history";
import { ROADS } from "./talk-clock-roads";

/** A repeat, then something new, then the repeat once more. */
const MIXES = ["same", "same", "new", "same", "new", "yes"];

// A run that starts from a history gives its ruler words: the kit counts
// the history's rulings as new at the first pass, and so would leave a
// silence there out of its count to the hand-up.
export const sweep = (road: keyof typeof ROADS, from: number, to: number) =>
  runs(from, to, async (seed) => {
    const mixed = seed % 5 === 3;
    const fixed = seed % 5 === 1 ? { asker: MIXES }
      : mixed ? { ruler: "yes" } : {};
    const w = world(seed, fixed, seed % 2 === 0);
    const start = !mixed ? undefined : asksNewThenRepeats(
      await (await ROADS[road](world(seed))).talk());
    return (await drive(w, await ROADS[road](w, start))).bad;
  });
