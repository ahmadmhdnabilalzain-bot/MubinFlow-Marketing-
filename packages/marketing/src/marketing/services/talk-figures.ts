// A talk that sends up figures already read is about the figures, not
// about a post or an ad that goes out: it holds only what hands them to
// the client. Which alarm that is, is a closed list of kinds; every
// other alarm's talk holds its order. A talk stored before it carried
// the fact is known by its id, which is made from its alarm's kind.
import type { MarketingAlarm } from "@payroll/contract";
import type { MarketingTalk } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";

const FIGURES: readonly string[] =
  ["week-behind", "post-behind", "days-not-read"];

export const marketingFigureAlarm = (kind: MarketingAlarm["kind"]) =>
  FIGURES.includes(kind);

/** One talk a rise of the row: each reopening is a new one. */
export function marketingAlarmTalkId(client: string,
  a: Pick<MarketingAlarm, "kind" | "subject" | "history">) {
  const rises = (a.history ?? []).filter((h) => h.closedAt || h.answer)
    .length;
  return riseId(client, a, rises);
}

const riseId = (client: string,
  a: Pick<MarketingAlarm, "kind" | "subject">, rises: number) =>
  marketingKeyedId("talk", client, "alarm", a.kind, a.subject,
    ...rises ? [String(rises)] : []);

/** The talks as held: a stored one of a figures alarm is marked. Where
 * the alarms cannot be read they stay unmarked, and hold as any talk. */
export async function marketingFigureTalks(
  ops: Pick<MarketingStoreOps, "list">, client: string,
  talks: readonly MarketingTalk[]): Promise<readonly MarketingTalk[]> {
  if (!talks.some((t) => t.channel === "escalation" && !t.aboutFigures)) {
    return talks;
  }
  const l = await ops.list(client, "alarm", (a) =>
    marketingFigureAlarm(a.kind));
  if (!l.ok) return talks;
  const ids = new Set(l.records.flatMap(({ record: a }) =>
    Array.from({ length: (a.history?.length ?? 0) + 1 },
      (_, n) => riseId(client, a, n))));
  return talks.map((t) => ids.has(t.id)
    ? { ...t, aboutFigures: true as const } : t);
}
