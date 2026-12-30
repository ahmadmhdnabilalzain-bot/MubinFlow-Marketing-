// A long run is not ended: it is seen. Past an hour, or past two hundred
// turns, the run tells once who it is and how far it has come.

/** When a run is long enough to be told of. */
export const LONG_TURNS = 200;
export const LONG_SECONDS = 3600;

export type LongRun = {
  client: string; run: string; jobNumber: string | undefined;
  agent: string; turns: number; seconds: number; costMicros: number;
  /** The last thing the model said, "" when it has said nothing. */
  last: string;
};

/** What a run that went past its expected figures says of itself. */
export function past(turns: number, secs: number,
  l: { maxTurns: number; maxSeconds: number }): string | undefined {
  const over = [
    ...(turns > l.maxTurns ? [`${l.maxTurns} turns`] : []),
    ...(secs > l.maxSeconds ? [`${l.maxSeconds} seconds`] : [])];
  return over.length ? `past ${over.join(" and ")}` : undefined;
}

type Who = Pick<LongRun, "client" | "run" | "jobNumber" | "agent">;

export function longWatch(who: Who,
  tell: ((a: LongRun) => void) | undefined) {
  const t0 = Date.now();
  const now = { turns: 0, costMicros: 0, last: "" };
  let told = false;
  const say = () => {
    if (told || !tell) return;
    told = true;
    tell({ ...who, ...now, seconds: Math.round((Date.now() - t0) / 1000) });
  };
  // the hour is told even of a run that says nothing at all
  const hour = setTimeout(say, LONG_SECONDS * 1000);
  return {
    said: (text: string) => { now.last = text; },
    turn: (turns: number, costMicros: number) => {
      now.turns = turns;
      now.costMicros = costMicros;
      if (turns > LONG_TURNS) say();
    },
    done: () => clearTimeout(hour),
  };
}
