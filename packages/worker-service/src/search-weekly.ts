// The weekly note of a monthly search order (LEDGER 4rw, SEO-L3; plan
// S18): one short page a week for the four weeks after the hand-over,
// made only from facts that were read. Search Console's clicks,
// impressions and position for the week, and the week before it. A week
// with nothing recorded says so; a figure that was not read is never
// shown, and every figure names its source. Pure over the order and the
// doors the host gives; the words live in the client store (4me).
import { marketingClientLine } from "@payroll/contract";
import type { Words } from "./search-set";
import type { ConsoleFacts } from "./search-report";
import type { SearchOrder, SearchPorts } from "./search-order";

/** Four weekly notes follow a monthly order's hand-over. */
export const WEEKS = 4;
const DAY = 86_400_000;

export type WeekRange = { from: string; to: string };

/** What one week's note is made from: read, never made up. */
export type WeekFacts = { searchConsole: ConsoleFacts;
  /** The week before, when it was read; absent for week one. */
  before?: ConsoleFacts };

/** Where a monthly order stands on its weekly notes. */
export type WeeklyState = { from: string;
  /** The facts of each note made, by week number: read once. */
  made: Record<string, WeekFacts> };

/** The doors the weekly notes use. */
export type WeeklyPorts = Pick<SearchPorts, "tell"> & {
  /** Reads Search Console for the days of a week. Absent: no figure. */
  week?(o: SearchOrder, r: WeekRange): Promise<ConsoleFacts>;
};

const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** The days of week `n` (1 to 4), counted from the start day. */
export function weekRange(from: string, n: number): WeekRange {
  const s = Date.parse(from.slice(0, 10));
  return { from: day(s + (n - 1) * 7 * DAY), to: day(s + (n * 7 - 1) * DAY) };
}

/** Starts the weekly notes of a monthly order, once, on the day of
 * the hand-over. */
export function startWeekly(o: SearchOrder, at: string): void {
  if (o.monthly && !o.weekly) o.weekly = { from: at.slice(0, 10),
    made: {} };
}

/** The weeks whose seven days are over and whose note is not made. */
export function weeksDue(o: SearchOrder, at: string): number[] {
  const w = o.weekly;
  if (!o.monthly || !w || o.closed) return [];
  const out: number[] = [];
  for (let n = 1; n <= WEEKS; n += 1) {
    const over = Date.parse(w.from) + n * 7 * DAY <= Date.parse(at);
    if (over && !w.made[String(n)]) out.push(n);
  }
  return out;
}

const text = (id: string, v: Record<string, string> = {}): Words =>
  marketingClientLine(`search-weekly.${id}`, v);
const round = (n: number) => String(Math.round(n * 10) / 10);

/** One Search Console line: the source, the days, then the figures that
 * were read. A week with no data, or one that could not be read, says
 * so and shows no figure. */
function consoleLine(c: ConsoleFacts, id: "gsc" | "before"): Words {
  if (c.state === "not-connected") return text("gsc.none");
  if (c.state === "failed") return text("gsc.failed");
  if (c.impressions === 0) return text("gsc.empty", { from: c.from,
    to: c.to });
  const v = { from: c.from, to: c.to, clicks: String(c.clicks),
    impressions: String(c.impressions) };
  return c.position === undefined ? text(`${id}.readNoPosition`, v)
    : text(`${id}.read`, { ...v, position: round(c.position) });
}

/** The note of week `n` in the order's languages: with one, both sides
 * carry it (5bf). An order filed before that answer keeps both. */
export function weeklyNote(n: number, r: WeekRange, f: WeekFacts,
  langs: readonly ("en" | "ar")[] = ["en", "ar"]): Words {
  const lines = [text("title", { n: String(n), weeks: String(WEEKS),
    from: r.from, to: r.to }), consoleLine(f.searchConsole, "gsc")];
  const b = f.before;
  if (b?.state === "read" && b.impressions > 0) {
    lines.push(consoleLine(b, "before"));
  }
  lines.push(text("source"));
  const side = (l: "en" | "ar") => lines.map((x) =>
    x[langs.length === 1 ? langs[0]! : l]).join("\n");
  return { en: side("en"), ar: side("ar") };
}

async function read(o: SearchOrder, p: WeeklyPorts, r: WeekRange):
Promise<ConsoleFacts> {
  if (!p.week) return { state: "not-connected" };
  try { return await p.week(o, r); } catch (e) {
    return { state: "failed", why: (e as Error).message.slice(0, 200) };
  }
}

/** Makes and queues every weekly note that is due. The facts of a week
 * are read once and kept, so a retry never asks again; the outbox says a
 * note once per key. Returns the weeks queued. */
export async function runWeekly(o: SearchOrder, p: WeeklyPorts,
  at: string): Promise<number[]> {
  const w = o.weekly;
  const out: number[] = [];
  if (!w) return out;
  for (const n of weeksDue(o, at)) {
    const r = weekRange(w.from, n);
    const f: WeekFacts = { searchConsole: await read(o, p, r) };
    if (n > 1) f.before = await read(o, p, weekRange(w.from, n - 1));
    const note = weeklyNote(n, r, f, o.languages);
    await p.tell?.(o, `search/${o.id}/weekly/${n}`, "stage", note, at);
    w.made[String(n)] = f;
    out.push(n);
  }
  return out;
}
