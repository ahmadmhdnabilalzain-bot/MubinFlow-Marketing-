// The one check before silence approves anything outside the social
// order's own tick: the client was really told (every message was
// sent), their setting can be read, and the window is their own, never
// shorter than what they were told. The social order applies the same
// reading through `heardAt` and `promised`.
import { marketingClientLine } from "@payroll/contract";
import { chosenHours, later, toldAt } from "./answer-window";
import { queueClientMessage } from "./client-messages";
import { movesDate, promisedHours, type Told } from "./promise";
import type { ServiceRecords } from "./records";
import { rulesOf } from "./silence";
import type { ServicePorts } from "./types";

export type Asked = {
  /** Names the thing waiting; a notice of a change is filed under it. */
  base: string;
  /** The messages that told the client of it; all must have gone. */
  keys: readonly string[];
  shownAt: string; now: string;
  /** The hours that bear on it, null for never; read when unset. */
  hours?: number | null | undefined;
};

/** The window silence may be judged by, or null: it may not approve. */
export async function clientTold(ports: ServicePorts,
  records: ServiceRecords, client: string, a: Asked):
  Promise<{ window: number; since: string } | null> {
  let since = a.shownAt;
  for (const key of a.keys) {
    const at = await toldAt(records, client, key);
    if (at === null) return null;
    since = later(since, at);
  }
  if (a.keys.length === 0) return null;
  let hours = a.hours;
  if (hours === undefined) {
    const rules = await rulesOf(records, client, ports);
    if (rules.unread) return null;
    hours = chosenHours(rules.silenceHours);
  }
  const held = await keptWindow(ports, records, client, a.base, a.now,
    hours, since);
  return held ? { window: held.hours, since: held.since } : null;
}

type Kept = Told & { was?: number | null; n?: number };

export const stamp = (ms: number): string => new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dubai", weekday: "long", day: "numeric", month: "short",
  hour: "2-digit", minute: "2-digit", hour12: false }).format(
  new Date(ms)).replace(/,? (\d\d:\d\d)$/, " at $1");

/** The window to judge by, and where it starts, keeping what the client
 * was told (promise.ts); null when silence may not approve. A change
 * that moves the date is told to them once. */
async function keptWindow(ports: ServicePorts, records: ServiceRecords,
  client: string, base: string, now: string, hours: number | null,
  since: string): Promise<{ hours: number; since: string } | null> {
  const id = `${client}/${base}`;
  const kept = await records.get<Kept>("window-told", id)
    ?? { told: hours, was: hours, n: 0 };
  if (kept.was !== undefined && movesDate(kept.was, hours)) {
    kept.n = (kept.n ?? 0) + 1;
    await queueClientMessage({ host: { ports }, records }, { client,
      key: `${base}/window/${kept.n}`, at: now, kind: "stage",
      ...(hours === null
        ? marketingClientLine("social.lines.window-changed-wait")
        : marketingClientLine("social.lines.window-changed", { by: stamp(
          Date.parse(kept.told === null ? now : since)
          + hours * 3_600_000) })) });
  }
  kept.was = hours;
  const sent = kept.told === null && kept.n
    ? await toldAt(records, client, `${base}/window/${kept.n}`) : null;
  const win = promisedHours(kept, hours, sent);
  await records.put("window-told", id, kept);
  return win === null ? null
    : { hours: win, since: later(since, kept.from ?? null) };
}
