// The client's own answer window, as one reading of it for every path:
// 48 hours unless they chose longer, or never. Also when the client was
// really told of something, and the team's note when the setting cannot
// be read for long.
import { MARKETING_SILENCE_DEFAULT_HOURS } from "@payroll/engine/marketing";
import type { ServiceRecords } from "./records";

/** The hours silence waits, or null: nothing goes without an answer. */
export const chosenHours = (w: number | "never"): number | null =>
  w === "never" ? null : Math.max(w, MARKETING_SILENCE_DEFAULT_HOURS);

/** The later of two instants; the first when the second is unset. */
export const later = (a: string, b: string | null): string =>
  b !== null && Date.parse(b) > Date.parse(a) ? b : a;

/** When the client was told by the message `key`, or null when they
 * were not: never queued, or the sender could not send it. */
export async function toldAt(records: ServiceRecords, client: string,
  key: string): Promise<string | null> {
  const full = `${client}/${key}`;
  const m = await records.get<{ at: string }>("client-message", full);
  if (!m) return null;
  const sent = await records.get<{ at: string }>("client-message-sent",
    full);
  if (sent) return later(m.at, sent.at);
  return await records.get("client-message-failed", full) ? null : m.at;
}

/** How long the setting may be unreadable before the team is told. */
export const UNREAD_TELL_HOURS = 1;
const UNREAD = "silence-unread";
type Unread = { since: string | null; told?: boolean };

/** Keeps since when a client's setting could not be read, puts it on
 * the team's queue once that lasts, and closes it when it reads again. */
export async function noteUnread(records: ServiceRecords, client: string,
  unread: boolean, now: string): Promise<void> {
  const was = await records.get<Unread>(UNREAD, client);
  const key = `${client}/silence-setting-unread`;
  const item = (status: string, since: string) => records.put(
    "senior-queue", key, { client, order: "-", piece: "-",
      seat: "account-manager", kind: "silence-setting-unread", status,
      at: now, reasons: [`the client's approval setting cannot be read `
        + `since ${since}: nothing is approved by silence until it is`],
      by: { kind: "system", id: "silence" } });
  if (!unread) {
    if (!was?.since) return;
    if (was.told) await item("closed", was.since);
    return records.put(UNREAD, client, { since: null });
  }
  const since = was?.since ?? now;
  const due = Date.parse(now) - Date.parse(since)
    >= UNREAD_TELL_HOURS * 3_600_000;
  if (due && !was?.told) await item("open", since);
  await records.put(UNREAD, client, { since,
    told: due || was?.told === true });
}
