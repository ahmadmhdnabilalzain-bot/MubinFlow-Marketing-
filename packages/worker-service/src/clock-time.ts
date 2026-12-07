// A client's own time: the local date, hour and weekday of an instant in
// an IANA zone, and the day before. Zones come from the platform's own
// tables (`Intl`); an unknown zone falls back to the Gulf, never throws.
export type Local = { date: string; hour: number; weekday: number;
  month: number };

const FALLBACK = "Asia/Dubai";

/** The local date (YYYY-MM-DD), hour (0 to 23), ISO weekday (1 is
 * Monday) and month (1 to 12) of an instant. */
export function localOf(instant: string, zone: string): Local {
  const t = Date.parse(instant);
  const at = new Date(Number.isFinite(t) ? t : 0);
  let fmt: Intl.DateTimeFormat;
  try {
    fmt = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hourCycle:
      "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", weekday: "short" });
  } catch {
    return localOf(instant, FALLBACK);
  }
  const p = Object.fromEntries(fmt.formatToParts(at).map((x) =>
    [x.type, x.value]));
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return { date: `${p["year"]}-${p["month"]}-${p["day"]}`,
    hour: Number(p["hour"]) % 24, weekday: days.indexOf(p["weekday"]!) + 1,
    month: Number(p["month"]) };
}

/** The date `n` days before a YYYY-MM-DD date. */
export function daysBefore(date: string, n: number): string {
  return new Date(Date.parse(`${date}T12:00:00Z`) - n * 86_400_000)
    .toISOString().slice(0, 10);
}
