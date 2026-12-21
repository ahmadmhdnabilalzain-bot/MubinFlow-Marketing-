// Client memory in the service (owner rules 4vc, 4vy): the client's
// record kept in the service's own records, and the generic functions of
// tools/lib (never copied) applied to it at the four moments of an
// order: the order opens, a piece is handed over, results are read, and
// the month's report is made. A thin port: no rule lives here.
import {
  addDelivered, attachRows, barFaultsOf, type ClientRecord, type Print,
} from "../../../tools/lib/client-memory-hooks.mjs";
import { setChannelFigures } from "../../../tools/lib/client-record.mjs";
import { historyOf } from "../../../tools/lib/client-history.mjs";
import { reportForPeriod } from "../../../tools/lib/client-bar.mjs";
import type { ServiceRecords } from "./records";

export const MEMORY = "client-record";
const empty = (): ClientRecord => ({ version: 1, pieces: [] });

export const readClientRecord = async (r: ServiceRecords,
  client: string): Promise<ClientRecord> =>
  (await r.get<ClientRecord>(MEMORY, client)) ?? empty();

/** The order opens: the client has a record from now on (kept if it had
 * one). */
export async function openClientRecord(r: ServiceRecords, client: string):
Promise<void> {
  if (!(await r.get(MEMORY, client))) await r.put(MEMORY, client, empty());
}

/** A hand-over: the delivered pieces join the record; the ids filed. */
export async function fileHandOver(r: ServiceRecords, client: string,
  prints: Print[]): Promise<string[]> {
  const out = addDelivered(await readClientRecord(r, client), prints);
  if (out.filed.length > 0) await r.put(MEMORY, client, out.record);
  return out.filed;
}

/** Per-ad results join the pieces they belong to; the rest is listed. */
export async function fileServiceResults(r: ServiceRecords, client: string,
  rows: unknown[], period: string) {
  const out = attachRows(await readClientRecord(r, client), rows, period);
  await r.put(MEMORY, client, out.record);
  return { attached: out.attached, unmatched: out.unmatched };
}

/** A channel's figures for a period, as read from the daily readings or
 * the service's own totals: the bar is read from them. */
export async function fileChannelFigures(r: ServiceRecords, client: string,
  period: string, channel: string, metrics: Record<string, number>) {
  const rec = await readClientRecord(r, client);
  await r.put(MEMORY, client, setChannelFigures(rec, period, channel,
    metrics));
}

/** What the month's report lacks of the bar ([] when it states it). */
export async function monthlyBarFaults(r: ServiceRecords, client: string,
  text: string, period: string): Promise<string[]> {
  return barFaultsOf(await readClientRecord(r, client), text, period);
}

/** The bar lines for a period, to put in a report the code writes. */
export async function barLinesFor(r: ServiceRecords, client: string,
  period: string): Promise<string[]> {
  return reportForPeriod(await readClientRecord(r, client), period);
}

export async function clientHistory(r: ServiceRecords, client: string,
  now: string): Promise<string> {
  return historyOf(await readClientRecord(r, client), now);
}
