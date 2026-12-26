// A paid take whose result never reached the file holds its step with one
// row, and only a person answers it: the team's queue shows the row, and
// one press allows one new take.
import {
  marketingAnswerAlarm, marketingOk, marketingRefuse, marketingRunRow,
} from "@payroll/marketing/marketing";
import { kit } from "../host";
import type { Seat } from "../seat";
import { isTeamSeat } from "./access";

export type LostTake = { client: string; subject: string; at: string };

const ALLOWED = "A team member allowed one new take.";

/** Every take that waits for a press; null when they cannot be read. */
export async function lostTakes(seat: Seat): Promise<LostTake[] | null> {
  try {
    if (!isTeamSeat(seat)) return null;
    const s = (await kit()).ports.store;
    const all = await s.operatorViewClientIds();
    if (!all.ok) return null;
    const out: LostTake[] = [];
    for (const client of all.clients) {
      const rows = await s.list(client, "alarm", (a) =>
        marketingRunRow(a.subject) && a.closedAt === undefined
        && a.answer === undefined);
      if (!rows.ok) return null;
      out.push(...rows.records.map(({ record: a }) =>
        ({ client, subject: a.subject, at: a.raisedAt })));
    }
    return out.sort((a, b) => a.at.localeCompare(b.at));
  } catch { return null; }
}

/** The person's press; false when nothing was recorded. */
export async function buyNewTake(seat: Seat, client: string,
  subject: string, at = new Date().toISOString()): Promise<boolean> {
  if (!isTeamSeat(seat) || !marketingRunRow(subject)) return false;
  try {
    const s = (await kit()).ports.store;
    const r = await s.transaction(client, async (tx) => {
      const w = await marketingAnswerAlarm(tx, client, "talk-held",
        subject, at, "account-manager",
        { kind: "action", words: ALLOWED });
      return w.ok ? marketingOk({})
        : marketingRefuse("already-decided", w.why);
    });
    return r.ok;
  } catch { return false; }
}
