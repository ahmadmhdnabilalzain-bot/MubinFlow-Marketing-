// The days of a platform's figures that are still to be had. One row
// stands for a platform, not for a day: a good pass reads the days that
// were missed, and the row closes only when none is missing. A day the
// platform cannot give any more is written once, on the open row or on
// one filed for it, is not asked for again, and only a person closes a
// row that carries it.
import { changeTeamRow, rowSeat, TEAM_QUEUE } from "@payroll/contract";
import { marketingIsTotalsOnly } from "@payroll/engine/marketing";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { Outcome } from "@payroll/marketing-queue";
import {
  fileMatter, type FigureDeps, type JobResult, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { agentOfUnit } from "./config";

/** What the host keeps of the days asked for and given up. */
export type DayBook = {
  /** The first and latest day ever put on the queue for this
   * platform. */
  span(client: string, platform: string):
  Promise<{ first?: string; last?: string }>;
  given(client: string, platform: string): Promise<string[]>;
  /** Writes the days, in one line, on the platform's row (filing one
   * where none is open), and keeps each. */
  giveUp(client: string, platform: string, days: string[],
    why: string): Promise<void>;
};

/** A day further back than this is not read any more. */
const BACK_DAYS = 120;
/** Most days one pass reads back; the next pass takes the rest. */
const PER_PASS = 30;
/** A platform may be this late with a day's figures. */
const LATE_DAYS = 3;
/** How a line for a day given up ends; the row keeps such lines. */
export const GIVEN_UP = "it is not asked again.";
/** Said on a row that carries a lost day: no later read closes it. */
export const CLOSES = "A person closes this row: a lost day does not "
  + "come back.";
/** Codes that say the day itself is not there to be had. */
const GONE = ["no-row", "no-totals", "operation-not-offered",
  "invalid-input"];

const AREA = "days-given-up";

const named = (days: string[]) => days.length === 1 ? days[0]!
  : `${days.length} days from ${days[0]} to ${days.at(-1)}`;

export function dayBook(db: SqlRunner, records: ServiceRecords,
  at: () => string): DayBook {
  const given = async (client: string, platform: string) =>
    await records.get<string[]>(AREA, `${client}/${platform}`) ?? [];
  return { given,
    async span(client, platform) {
      const r = await db.query("select min(payload->>'day') as first, "
        + "max(payload->>'day') as last from queue_units where client = $1 "
        + "and kind = 'daily-read' and payload->>'platform' = $2",
      [client, platform]);
      const day = (d: unknown) => typeof d === "string" ? d : undefined;
      const first = day(r.rows[0]?.first), last = day(r.rows[0]?.last);
      return { ...(first ? { first } : {}), ...(last ? { last } : {}) };
    },
    async giveUp(client, platform, days, why) {
      const key = `${client}/stopped/daily-read-${platform}`;
      const row = await records.get<{ status: string; reasons: string[] }>(
        TEAM_QUEUE, key);
      const line = `${platform} cannot give ${named(days)} (${why}); `
        + GIVEN_UP;
      // told always: on the open row, else on a row of its own
      if (row?.status === "open") {
        const said = row.reasons.includes(CLOSES) ? [] : [CLOSES];
        await changeTeamRow(records, key,
          { reasons: [...row.reasons, ...said, line] });
      } else {
        await fileMatter({ records } as never, key, { client,
          kind: "triage", at: at(), seat: rowSeat(agentOfUnit(
            { kind: "daily-read" }), "the days lost"),
          reasons: [CLOSES, line] });
      }
      await records.put(AREA, `${client}/${platform}`,
        [...await given(client, platform), ...days]);
    } };
}

const plus = (day: string, n: number) => new Date(Date.parse(
  `${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** The days neither read nor given up, up to the latest day ever
 * queued: an old unit run again must not hide a later day. */
async function missing(d: FigureDeps, book: DayBook, client: string,
  platform: string, day: string) {
  const all = await d.store.list(client, "daily-reading",
    (x) => x.platform === platform);
  if (!all.ok) throw new Error(`the readings cannot be read: ${all.code}`);
  const seen = all.records.map((r) => r.record);
  const done = new Set([...seen.filter((x) => x.state === "read")
    .map((x) => x.day), ...await book.given(client, platform)]);
  const span = await book.span(client, platform);
  const from = [...seen.map((x) => x.day), span.first ?? day].sort()[0]!;
  const upto = [span.last ?? day, day].sort()[1]!;
  const cut = plus(upto, -BACK_DAYS);
  const days: string[] = [], tooOld: string[] = [];
  for (let x = from; x <= upto; x = plus(x, 1)) {
    if (x !== day && !done.has(x)) (x < cut ? tooOld : days).push(x);
  }
  return { days, tooOld, upto };
}

/** Why a day that was not had is gone for good, or undefined. */
function gone(r: JobResult, old: string, upto: string) {
  const code = r.ok ? r.unread : "why" in r ? r.why : undefined;
  return code && GONE.includes(code) && old <= plus(upto, -LATE_DAYS)
    ? code : undefined;
}

/** After the unit's own day was read: the other days still missed. */
export async function catchUp(d: FigureDeps, book: DayBook,
  read: (old: string) => Promise<JobResult>, client: string,
  platform: string, day: string): Promise<Outcome> {
  const { days, tooOld, upto } = await missing(d, book, client, platform,
    day);
  if (tooOld.length > 0) {
    await book.giveUp(client, platform, tooOld,
      `more than ${BACK_DAYS} days back`);
  }
  const left: string[] = [];
  for (const old of days.slice(0, PER_PASS)) {
    // totals are of today only: an old day would be given today's
    if (marketingIsTotalsOnly(platform)) {
      // the latest day may still be had by its own unit
      if (old === upto) left.push(old);
      else await book.giveUp(client, platform, [old],
        "it gives today's totals");
      continue;
    }
    const r = await read(old);
    const why = gone(r, old, upto);
    if (why) await book.giveUp(client, platform, [old], why);
    else if (!r.ok || r.unread) left.push(old);
  }
  left.push(...days.slice(PER_PASS));
  return left.length === 0
    ? { ok: true, done: true, result: { note: `day ${day}` } }
    : { ok: true, done: false, why: `days still missing: ${left.join(", ")}`,
      result: { note: `day ${day}`, missing: left } };
}
