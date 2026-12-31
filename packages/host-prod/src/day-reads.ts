// The days of a platform's figures that are still to be had. One row
// stands for a platform, not for a day: a good pass reads the days that
// were missed, and the row closes only when none is missing. A day the
// platform cannot give any more is written on the row once, and is not
// asked for again.
import { changeTeamRow, TEAM_QUEUE } from "@payroll/contract";
import { marketingIsTotalsOnly } from "@payroll/engine/marketing";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import type { Outcome } from "@payroll/marketing-queue";
import type {
  FigureDeps, JobResult, ServiceRecords,
} from "@payroll/marketing-worker-service";

/** What the host keeps of the days asked for and given up. */
export type DayBook = {
  /** The first and latest day ever put on the queue for this
   * platform. */
  span(client: string, platform: string):
  Promise<{ first?: string; last?: string }>;
  given(client: string, platform: string): Promise<string[]>;
  /** Writes the day on the platform's open row, and keeps it. */
  giveUp(client: string, platform: string, day: string,
    why: string): Promise<void>;
};

/** Most days one pass reads back; the next pass takes the rest. */
const PER_PASS = 30;
/** A platform may be this late with a day's figures. */
const LATE_DAYS = 3;
/** How a line for a day given up ends; the row keeps such lines. */
export const GIVEN_UP = "it is not asked again.";
/** Codes that say the day itself is not there to be had. */
const GONE = ["no-row", "no-totals", "operation-not-offered",
  "invalid-input"];

const AREA = "days-given-up";

export function dayBook(db: SqlRunner, records: ServiceRecords): DayBook {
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
    async giveUp(client, platform, day, why) {
      const key = `${client}/stopped/daily-read-${platform}`;
      const row = await records.get<{ status: string; reasons: string[] }>(
        TEAM_QUEUE, key);
      if (row?.status === "open") {
        await changeTeamRow(records, key, { reasons: [...row.reasons,
          `${platform} cannot give ${day} (${why}); ${GIVEN_UP}`],
        });
      }
      await records.put(AREA, `${client}/${platform}`,
        [...await given(client, platform), day]);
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
  const days: string[] = [];
  for (let x = from < plus(upto, -120) ? plus(upto, -120) : from; x <= upto;
    x = plus(x, 1)) {
    if (x !== day && !done.has(x)) days.push(x);
  }
  return { days, upto };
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
  const { days, upto } = await missing(d, book, client, platform, day);
  const left: string[] = [];
  for (const old of days.slice(0, PER_PASS)) {
    // totals are of today only: an old day would be given today's
    if (marketingIsTotalsOnly(platform)) {
      // the latest day may still be had by its own unit
      if (old === upto) left.push(old);
      else await book.giveUp(client, platform, old,
        "it gives today's totals");
      continue;
    }
    const r = await read(old);
    const why = gone(r, old, upto);
    if (why) await book.giveUp(client, platform, old, why);
    else if (!r.ok || r.unread) left.push(old);
  }
  left.push(...days.slice(PER_PASS));
  return left.length === 0
    ? { ok: true, done: true, result: { note: `day ${day}` } }
    : { ok: true, done: false, why: `days still missing: ${left.join(", ")}`,
      result: { note: `day ${day}`, missing: left } };
}
