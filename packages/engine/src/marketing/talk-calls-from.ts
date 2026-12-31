// A talk filed before calls were recorded is read into them once, from its
// turns: what a seat said was a call it answered, a mark of silence one it
// did not.
import type { MarketingTalk } from "./talks";

type Call = NonNullable<MarketingTalk["calls"]>[number];

const SILENT = new RegExp(" gave no words when asked$| was sent back: "
  + "| ruled without saying whether the work stands$", "u");
const SPOKEN = ["ruling", "confirm", "again", "answer"];

export function marketingTalkCallsFrom(t: MarketingTalk): Call[] {
  const calls: Call[] = [];
  const times = new Map<string, { at: string; n: number }>();
  t.turns.forEach((x, i) => {
    // an old wake was an asking: silent unless the seat's words follow
    const silent = x.reasked === true
      || (x.kind === "event" && SILENT.test(x.text));
    if (!silent && !SPOKEN.includes(x.kind)) return;
    const was = times.get(x.by);
    const n = was === undefined ? 1 : was.at === x.at ? was.n : was.n + 1;
    if (silent) times.set(x.by, { at: x.at, n });
    else times.delete(x.by);
    calls.push({ by: x.by, at: x.at, seen: i, n: silent ? n : 1,
      what: x.kind === "ruling" ? "ruling" : "yes",
      end: silent ? "silent" : "answered" });
  });
  return calls;
}
