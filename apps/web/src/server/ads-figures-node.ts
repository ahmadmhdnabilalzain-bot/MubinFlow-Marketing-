// The ads figures the client reads (LEDGER 4un): the month's report the
// job kept, with each platform's limit from the plan the client
// approved. Loaded as Node loads it (never bundled), by ads-figures.ts;
// it holds no seat. It only reads: nothing here writes a record.
import {
  ADS_ORDER_STATE, ADS_REPORT, type AdsMonthReport, type AdsState,
  type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { serviceRecords } from "./social-view-node";

export type PlatformFigures = { platform: string;
  /** Null when the platform could not be read: never shown as 0. */
  spendAed: number | null;
  /** The plan's total for this platform; null when none is recorded. */
  limitAed: number | null; results: number | null;
  /** The 30 days before we started; null when nothing was read. */
  resultsBefore: number | null; paused: boolean };
export type MonthFigures = { order: string; from: string; to: string;
  /** What the platforms read add up to; null when none was read. */
  spentAed: number | null; approvedAed: number; rows: PlatformFigures[];
  /** The platforms left out of the sum, and the UAE day of the read. */
  unread: string[]; since: string };

const uaeDay = (at: string) => new Date(Date.parse(at) + 4 * 3_600_000)
  .toISOString().slice(0, 10);

/** One report as the page shows it, platform by platform. */
export function monthFigures(r: AdsMonthReport,
  plan: AdsState["plan"] | undefined): MonthFigures {
  const limit = (p: string) => plan?.platforms
    .find((x) => x.platform === p)?.totalAed ?? null;
  const unread = r.rows.filter((x) => x.missing).map((x) => x.platform);
  const none = unread.length > 0 && unread.length === r.rows.length;
  return { order: r.order, from: r.from, to: r.to,
    spentAed: none ? null : r.spentAed, approvedAed: r.approvedAed,
    unread, since: unread.length > 0 ? uaeDay(r.madeAt) : "",
    rows: r.rows.map((x) => ({ platform: x.platform,
      spendAed: x.missing ? null : x.now.spendAed,
      limitAed: limit(x.platform),
      results: x.missing ? null : x.now.results,
      resultsBefore: x.before?.results ?? null,
      paused: r.pausedAt.includes(x.platform) })) };
}

/** The months reported for this client, the latest first. */
export async function adsFiguresOf(client: string,
  records: ServiceRecords | null = serviceRecords()):
  Promise<MonthFigures[]> {
  if (!records) return [];
  const out: MonthFigures[] = [];
  for (const { value: r } of await records.list<AdsMonthReport>(
    ADS_REPORT, `${client}/`)) {
    if (r.client !== client) continue;
    const s = await records.get<AdsState>(ADS_ORDER_STATE,
      `${client}/${r.order}`);
    out.push(monthFigures(r, s?.plan));
  }
  return out.sort((a, b) => b.from.localeCompare(a.from));
}

/** Whether the ads service shows for this client: it has an ads order
 * on record, or a month reported. The client home links the figures
 * page only then. */
export async function adsShownOf(client: string,
  records: ServiceRecords | null = serviceRecords()): Promise<boolean> {
  if (!records) return false;
  for (const col of [ADS_ORDER_STATE, ADS_REPORT]) {
    if ((await records.list(col, `${client}/`)).length > 0) return true;
  }
  return false;
}
