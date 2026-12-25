// What a Store refuses of a new record about a talk, whoever writes it,
// with no store in it: both Stores read the row named, then ask this.

import {
  marketingTalkRewrites, type MarketingTalk,
} from "@payroll/engine/marketing";

type Task = { artifact?: string; key?: string };

/** For a new task that exists to carry a talk, the talk it names ("" for
 * none); undefined for any other record. */
export function marketingTalkNamed(collection: string,
  record: unknown): string | undefined {
  const t = record as Task;
  return collection === "task" && t.artifact === "consult"
    ? t.key ?? "" : undefined;
}

export const MARKETING_TALK_UNHELD =
  "a talk task names a talk held for this client";

export const MARKETING_TALK_EMPTY = "a talk is written with its turns: "
  + "one from before the talk rule is only read";

/** Whether this write is a talk with no turn in it. Such a record may
 * be read; no Store writes one, but to mark an old one settled. */
export function marketingTalkEmpty(collection: string,
  record: unknown, replacing = false): boolean {
  const t = record as { turns?: unknown[]; settledBy?: string };
  return collection === "consult" && t.turns?.length === 0
    && !(replacing && t.settledBy !== undefined);
}

export const MARKETING_TALK_KEPT = "a talk that has a ruling is not "
  + "replaced: what was said stays";

/** Whether this write would drop or change what a ruled talk says. */
export function marketingTalkDropped(collection: string, old: unknown,
  next: unknown): boolean {
  return collection === "consult" && marketingTalkRewrites(
    old as MarketingTalk | undefined, next as MarketingTalk);
}
