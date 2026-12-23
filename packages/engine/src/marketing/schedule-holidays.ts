// UAE public holidays for working-day arithmetic, read from the one
// calendar the engine holds (gulf-calendar-*.ts). A moon-sighted day is
// an estimate until it is announced: every day of its window counts as
// off, so that no date or clock lands on a day that may turn out to be
// a holiday, and it is marked as an estimate.
import { GULF_FIXED } from "./gulf-calendar-data";
import { gulfAddDays } from "./gulf-calendar-dates";
import { gulfIndex } from "./gulf-calendar-index";
import type { GulfAnnouncement } from "./gulf-calendar-moving";

export type MarketingPublicHoliday = {
  date: string; name: string;
  /** True until a moon-sighted day is officially announced. */
  estimate: boolean;
};

type Year = ReadonlyMap<string, MarketingPublicHoliday>;
const cache = new Map<string, Year>();
type Announced = readonly GulfAnnouncement[];
const told = new WeakMap<Announced, Map<string, Year>>();

/** The fixed days alone, for a year outside the lunar table. */
function fixedOnly(year: string): Year {
  const out = new Map<string, MarketingPublicHoliday>();
  for (const f of GULF_FIXED.filter((x) => x.holiday)) {
    const first = `${year}-${String(f.month).padStart(2, "0")}-`
      + String(f.day).padStart(2, "0");
    for (let i = 0; i < f.days; i++) {
      const date = gulfAddDays(first, i)!;
      out.set(date, { date, name: f.name, estimate: false });
    }
  }
  return out;
}

function yearOf(year: string, announced: readonly GulfAnnouncement[]): Year {
  const ix = gulfIndex("ae", `${year}-01-01`, `${year}-12-31`, announced);
  if (!ix.ok) return fixedOnly(year);
  return new Map([...ix.index.marks].map(([date, marks]) => [date, {
    date, name: marks.map((m) => m.name).join(", "),
    estimate: marks.every((m) => m.status === "estimate") }]));
}

/** The public holiday on a date, or null. */
export function marketingPublicHoliday(date: string,
  announced: readonly GulfAnnouncement[] = []):
  MarketingPublicHoliday | null {
  const year = date.slice(0, 4);
  let years = announced.length === 0 ? cache : told.get(announced);
  if (!years) told.set(announced, years = new Map());
  let known = years.get(year);
  if (!known) years.set(year, known = yearOf(year, announced));
  return known.get(date) ?? null;
}
