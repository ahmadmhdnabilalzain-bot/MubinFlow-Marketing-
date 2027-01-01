// Every open row of every agent's matter, on the team's screen: a row
// that only an agent is asked about is still seen by a person when that
// agent cannot answer.
import { MARKETING_JOB_PATTERN }
  from "@payroll/contract";
import type { MarketingAlarm } from "@payroll/contract";
import {
  marketingRowAtPerson, marketingRowOpen, marketingRowWaits,
} from "@payroll/engine/marketing";
import {
  marketingRound, marketingRowButtons, marketingRowSeen,
  marketingRowTells, marketingStopNoted,
  type MarketingRowButton,
} from "@payroll/marketing/marketing";
import { kit } from "../host";
import type { Seat } from "../seat";
import { isTeamSeat } from "./access";

export type OpenRow = { client: string; subject: string;
  /** The seat that answers now; null once it is a person's. */
  to: string | null;
  order: string | null; at: string; why: string; words: string[];
  /** What was said on it so far; it stays open until it is closed. */
  said: string | null; seen: string; presses: MarketingRowButton[];
  /** Answering it may tell the client. */
  tells: boolean; round: number;
  /** Words kept on it that answered nothing, with who and when. */
  noted: { by: string; at: string; words: string }[];
  /** `<kind>/<subject>`, and the kind alone. */
  key: string; kind: string;
  /** Answered and not closed: being carried out, nothing to press. */
  carried: boolean;
  /** The reply that waits on a yes, whole. */
  draft: { en: string; ar: string } | null;
  /** An own reply here needs its Arabic too. */
  both: boolean;
  /** A stop here would only be noted. */
  stopNoted: boolean;
  /** A date row's offered slot, as its field takes it. */
  offered: string };

const ORDER = new RegExp(
  `\\b(${MARKETING_JOB_PATTERN}|INT-[\\w-]+|J-[\\w-]+)`);
/** Our own matters are filed under this client. */
const OWN = "us";

const carried = (a: MarketingAlarm) =>
  a.answer !== undefined && !marketingRowWaits(a);

const shown = (client: string, a: MarketingAlarm,
  now: string): OpenRow => ({ client,
  subject: a.subject, at: a.raisedAt, why: a.figures,
  to: marketingRowAtPerson(a, now) ? null : a.escalatedTo ?? a.owner,
  order: ORDER.exec(a.subject)?.[0] ?? null,
  words: [a.words, ...(a.askings ?? []).map((x) => x.words)]
    .filter((x): x is string => Boolean(x)),
  said: a.answer?.words ?? null, seen: marketingRowSeen(a),
  presses: carried(a) ? [] : marketingRowButtons(a),
  tells: marketingRowTells(a), key: `${a.kind}/${a.subject}`,
  kind: a.kind, carried: carried(a),
  round: marketingRound(a), noted: a.noted ?? [],
  stopNoted: marketingStopNoted(a),
  draft: a.draft ? { en: a.draft.en, ar: a.draft.ar } : null,
  both: a.shelf !== "chat",
  offered: a.offered ? new Date(Date.parse(a.offered) + 4 * 3_600_000)
    .toISOString().slice(0, 16) : "" });

/** The open rows, the oldest first; null when they cannot be read. */
export async function openRows(seat: Seat): Promise<OpenRow[] | null> {
  try {
    if (!isTeamSeat(seat)) return null;
    const { store: s, clock } = (await kit()).ports;
    const read = await clock.now();
    const now = read.ok ? read.instant : new Date().toISOString();
    const all = await s.operatorViewClientIds();
    if (!all.ok) return null;
    const out: OpenRow[] = [];
    for (const client of new Set([...all.clients, OWN])) {
      const rows = await s.list(client, "alarm", marketingRowOpen);
      if (!rows.ok) return null;
      out.push(...rows.records.map((r) => shown(client, r.record, now)));
    }
    // what waits for someone first, then what is being carried out
    return out.sort((a, b) => Number(a.carried) - Number(b.carried)
      || a.at.localeCompare(b.at));
  } catch { return null; }
}
