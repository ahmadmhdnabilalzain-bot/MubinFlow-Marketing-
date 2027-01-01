// The client's own answer window, as one reading of it for every path:
// 48 hours unless they chose longer, or never. Also when the client was
// really told of something, and the team's note when the setting cannot
// be read for long.
import { TEAM_QUEUE } from "@payroll/contract";
import { changeTeamRow, openTeamRow } from "@payroll/contract";
import { MARKETING_SILENCE_DEFAULT_HOURS } from "@payroll/engine/marketing";
import type { ServiceRecords } from "./records";

/** The hours silence waits, or null: nothing goes without an answer. */
export const chosenHours = (w: number | "never"): number | null =>
  w === "never" ? null : Math.max(w, MARKETING_SILENCE_DEFAULT_HOURS);

/** The later of two instants; the first when the second is unset. */
export const later = (a: string, b: string | null): string =>
  b !== null && Date.parse(b) > Date.parse(a) ? b : a;

/** When the client was told by the message `key`, or null when they
 * were not. Queued is not told: only the sender's own record of the
 * send counts, however long it takes. */
export async function toldAt(records: ServiceRecords, client: string,
  key: string): Promise<string | null> {
  const sent = await records.get<{ at: string }>("client-message-sent",
    `${client}/${key}`);
  return sent?.at ?? null;
}

/** How long a message may wait unsent before the team is told. */
export const UNSENT_TELL_HOURS = 6;

/** Puts one matter on the team's queue while a message of this client
 * has waited unsent too long, and closes it once all have gone. */
export async function watchUnsent(records: ServiceRecords,
  client: string, now: string): Promise<void> {
  const [queued, sent] = await Promise.all([
    records.list<{ client: string; at: string }>("client-message"),
    records.list("client-message-sent")]);
  const gone = new Set(sent.map((x) => x.key));
  const late = queued.filter((x) => x.value.client === client
    && !gone.has(x.key) && Date.parse(now) - Date.parse(x.value.at)
      >= UNSENT_TELL_HOURS * 3_600_000).map((x) => x.value.at).sort();
  const key = `${client}/client-not-told`;
  const was = await records.get<{ status: string }>(TEAM_QUEUE, key);
  if (late.length === 0) {
    if (was?.status === "open") await changeTeamRow(records, key,
      { status: "closed" });
    return;
  }
  if (was?.status === "open") return;
  await openTeamRow(records, key, { client, order: "-",
    piece: "-", seat: "account-manager", kind: "client-not-told",
    status: "open", at: now, reasons: [`a message to the client has not `
      + `been sent since ${late[0]}: check the mail sender and the `
      + `client's address. Nothing is approved by silence until it goes`],
    by: { kind: "system", id: "silence" } });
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
  const item = (status: string, since: string) => openTeamRow(
    records, key, { client, order: "-", piece: "-",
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
