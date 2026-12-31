// One seeded run of a store road under every rule of the clock; every
// other seed with the process dying inside a call.
import { drive, runs, world }
  from "../../../../../tools/lib/talk-clock-kit.mjs";
import { ROADS } from "./talk-clock-roads";

export const sweep = (road: keyof typeof ROADS, from: number, to: number) =>
  runs(from, to, async (seed) => {
    const w = world(seed, {}, seed % 2 === 0);
    return (await drive(w, await ROADS[road](w))).bad;
  });
