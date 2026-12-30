// A take whose result never reached the file holds its step with one
// row, and only a person answers it: the team's queue shows the row, and
// one press allows one new take.
import {
  marketingOk, marketingPressTake, marketingRound, marketingTakeRow,
} from "@payroll/marketing/marketing";
import { kit } from "../host";
import type { Seat } from "../seat";
import { isTeamSeat } from "./access";

export type LostTake = { client: string; subject: string; at: string;
  round: number };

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
        marketingTakeRow(a.subject) && a.closedAt === undefined
        && a.answer === undefined);
      if (!rows.ok) return null;
      out.push(...rows.records.map(({ record: a }) =>
        ({ client, subject: a.subject, at: a.raisedAt,
          round: marketingRound(a) })));
    }
    return out.sort((a, b) => a.at.localeCompare(b.at));
  } catch { return null; }
}

export type Pressed = "allowed" | "closed" | "refused";

/** The person's press. */
export async function buyNewTake(seat: Seat, client: string,
  subject: string, round = 0): Promise<Pressed> {
  if (!isTeamSeat(seat) || !marketingTakeRow(subject)) return "refused";
  try {
    const { ports } = await kit();
    const now = await ports.clock.now();
    if (!now.ok) return "refused";
    let said: Pressed = "refused";
    const r = await ports.store.transaction(client, async (tx) => {
      said = await marketingPressTake(tx, client, subject,
        subject.slice("run ".length), now.instant, ALLOWED, round);
      return marketingOk({});
    });
    return r.ok ? said : "refused";
  } catch { return "refused"; }
}
