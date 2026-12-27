// Every open row of every agent's matter, on the team's screen: a row
// that only an agent is asked about is still seen by a person when that
// agent cannot answer.
import type { MarketingAlarm } from "@payroll/contract";
import { marketingRowOpen } from "@payroll/engine/marketing";
import {
  marketingRowButtons, marketingRowSeen, type MarketingRowButton,
} from "@payroll/marketing/marketing";
import { kit } from "../host";
import type { Seat } from "../seat";
import { isTeamSeat } from "./access";

export type OpenRow = { client: string; subject: string; to: string;
  order: string | null; at: string; why: string; words: string[];
  /** What was said on it so far; it stays open until it is closed. */
  said: string | null; seen: string; presses: MarketingRowButton[] };

const ORDER = /\b(C-\d{4}-J\d{3}|INT-[\w-]+|J-[\w-]+)/;
/** Our own matters are filed under this client. */
const OWN = "us";

const shown = (client: string, a: MarketingAlarm): OpenRow => ({ client,
  subject: a.subject, to: a.owner, at: a.raisedAt, why: a.figures,
  order: ORDER.exec(a.subject)?.[0] ?? null,
  words: [a.words, ...(a.askings ?? []).map((x) => x.words)]
    .filter((x): x is string => Boolean(x)),
  said: a.answer?.words ?? null, seen: marketingRowSeen(a),
  presses: marketingRowButtons(a) });

/** The open rows, the oldest first; null when they cannot be read. */
export async function openRows(seat: Seat): Promise<OpenRow[] | null> {
  try {
    if (!isTeamSeat(seat)) return null;
    const s = (await kit()).ports.store;
    const all = await s.operatorViewClientIds();
    if (!all.ok) return null;
    const out: OpenRow[] = [];
    for (const client of new Set([...all.clients, OWN])) {
      const rows = await s.list(client, "alarm", marketingRowOpen);
      if (!rows.ok) return null;
      out.push(...rows.records.map((r) => shown(client, r.record)));
    }
    return out.sort((a, b) => a.at.localeCompare(b.at));
  } catch { return null; }
}
