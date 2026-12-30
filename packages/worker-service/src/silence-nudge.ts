// Silence approves nothing the client was not reminded of: a reminder of
// the wait was sent, and the time it gave has come. Where none is on its
// way in the window's last day, one goes then; past the window (the runner
// or the mail was down) it names 24 hours ahead.
import { marketingClientLine } from "@payroll/contract";
import { queueClientMessage } from "./client-messages";
import { toldAt } from "./answer-window";
import { stamp } from "./client-told";
import type { ServiceRecords } from "./records";
import type { ServicePorts } from "./types";

const DAY = 86_400_000;
const COLLECTION = "silence-nudge";
type Env = { host: { ports: ServicePorts }; records: ServiceRecords };

/** The reminder a wait stands on. `rel`: its words count the hours from
 * when it is read; else they name `until`. */
export type Nudge = { key: string; at: string; until: string; rel?: true };

export const noteNudge = (records: ServiceRecords, client: string,
  base: string, n: Nudge) =>
  records.put(COLLECTION, `${client}/${base}`, n);

/** `base` names the wait and its round; `scope` leads the key of a late
 * reminder, one mail for all that close together; `end` is when the
 * window closes. */
export type Wait = { base: string; scope: string; now: string; end: number };

/** Whether silence may approve this wait now. Asked in the window's last
 * day too, so the reminder goes in time; before that it does nothing. */
export async function reminded(e: Env, client: string, w: Wait):
  Promise<boolean> {
  const n = await e.records.get<Nudge>(COLLECTION, `${client}/${w.base}`);
  const now = Date.parse(w.now);
  if (n) {
    const sent = await toldAt(e.records, client, n.key);
    if (sent === null) return false;
    const [s, until] = [Date.parse(sent), Date.parse(n.until)];
    if (n.rel) return now >= s + until - Date.parse(n.at);
    // one that went out after its own date reminds of nothing
    if (s < until) return now >= until;
  }
  else if (now < w.end - DAY) return false;
  const until = new Date(w.end > now ? w.end : now + DAY).toISOString();
  const key = `${w.scope}/reminder-late/${until}`;
  await queueClientMessage(e, { client, key, kind: "reminder", at: w.now,
    ...marketingClientLine("social.lines.reminder-late",
      { by: stamp(Date.parse(until)) }) });
  await noteNudge(e.records, client, w.base, { key, at: w.now, until });
  return false;
}
