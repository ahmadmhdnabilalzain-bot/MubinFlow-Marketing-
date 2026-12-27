// A floor run stopped on a held talk, started again, goes on with the
// talk it filed (talks.json): what was said keeps its time, and each
// asking a side met with silence stays on it. The seats' kept answers
// (floor-guide-parts.ts) replay what was said, so nothing is bought twice.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  marketingTalkBookkeeping, type MarketingTalk,
} from "@payroll/engine/marketing";

export const FLOOR_TALKS_FILE = "talks.json";

/** A seat that was asked and gave no words at all. */
export class FloorSilent extends Error {
  constructor() { super("the seat said nothing"); }
}

export function floorFiledTalks(dir: string | undefined):
  Map<string, MarketingTalk> {
  const file = dir === undefined ? "" : path.join(dir, FLOOR_TALKS_FILE);
  if (!existsSync(file)) return new Map();
  const list = JSON.parse(readFileSync(file, "utf8")) as MarketingTalk[];
  return new Map(list.map((t) => [t.id, t]));
}

type Turn = NonNullable<MarketingTalk["turns"]>[number];
const said = (turns: readonly Turn[]) =>
  turns.filter((x) => !marketingTalkBookkeeping(x));

/** `now`, this run's talk, as the filed record goes on. A talk whose
 * words differ from the filed ones is another matter and stands alone. */
export function floorResumed(filed: MarketingTalk | undefined,
  now: MarketingTalk): MarketingTalk {
  if (filed === undefined) return now;
  const before = said(filed.turns), after = said(now.turns);
  const same = before.slice(0, after.length).every((x, i) => {
    const y = after[i]!;
    return x.kind === y.kind && x.by === y.by && x.text === y.text;
  });
  if (!same) return now;
  const marks = now.turns.filter(marketingTalkBookkeeping);
  const turns = [...filed.turns, ...after.slice(before.length), ...marks];
  // replayed less far than filed: the filed talk stands as it was
  return after.length < before.length ? { ...filed, turns }
    : { ...now, turns };
}
