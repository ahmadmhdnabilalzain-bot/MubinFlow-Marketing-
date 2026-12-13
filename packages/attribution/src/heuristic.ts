import { addCredit, valueOf, type Credit, type Journey } from "./types";

function converting(js: Journey[]): Journey[] {
  return js.filter((j) => j.converted && j.path.length > 0);
}

export function firstTouch(js: Journey[]): Credit {
  const c: Credit = {};
  for (const j of converting(js)) addCredit(c, j.path[0]!, valueOf(j));
  return c;
}

export function lastTouch(js: Journey[]): Credit {
  const c: Credit = {};
  for (const j of converting(js)) {
    addCredit(c, j.path[j.path.length - 1]!, valueOf(j));
  }
  return c;
}

export function linear(js: Journey[]): Credit {
  const c: Credit = {};
  for (const j of converting(js)) {
    const share = valueOf(j) / j.path.length;
    for (const ch of j.path) addCredit(c, ch, share);
  }
  return c;
}

/**
 * Credit halves every `halfLife` days back from the last touch. Without
 * day numbers each touch counts as one day.
 */
export function timeDecay(js: Journey[], halfLife = 7): Credit {
  const c: Credit = {};
  for (const j of converting(js)) {
    const days = j.days ?? j.path.map((_, i) => i);
    const end = days[days.length - 1]!;
    const w = days.map((d) => Math.pow(2, -(end - d) / halfLife));
    const sum = w.reduce((a, b) => a + b, 0);
    j.path.forEach((ch, i) => addCredit(c, ch, (w[i]! / sum) * valueOf(j)));
  }
  return c;
}
