// The known UAE seasonal effects over a span of dates (owner rule 4wk):
// Ramadan, Eid, summer and the National Day period. A season is named
// only when the dates really touch it (Ramadan only on days surely in
// it); a report never names one that does not apply. Summer is taken as
// 15 June to 15 September, a stated working convention, not a ruling.
// Ramadan and Eid are moon-sighted: marked an estimate until the
// official UAE announcement is recorded.
import { gulfRamadan } from "./gulf-calendar-ramadan";
import { gulfMovingDates } from "./gulf-calendar-moving";
import type { GulfAnnouncement } from "./gulf-calendar-moving";
import { marketingAddDays } from "./figures-path";

export type Season = { id: "ramadan" | "eid" | "summer" | "national-day";
  name: string; days: number; estimate: boolean };

const span = (from: string, to: string) => {
  const out: string[] = [];
  for (let d = from; d <= to; d = marketingAddDays(d, 1)) out.push(d);
  return out;
};
const inSummer = (d: string) => {
  const md = d.slice(5);
  return md >= "06-15" && md <= "09-15";
};
const inNational = (d: string) => d.slice(5) >= "11-28"
  && d.slice(5) <= "12-05";

/** The seasons that apply to the days from `from` to `to`. */
export function marketingSeasonsOver(from: string, to: string,
  announcements: GulfAnnouncement[] = []): Season[] {
  const days = span(from, to);
  const out: Season[] = [];
  const add = (id: Season["id"], name: string, n: number,
    estimate = false) => {
    if (n > 0) out.push({ id, name, days: n, estimate });
  };
  const ram = days.flatMap((d) => {
    const r = gulfRamadan({ country: "ae", date: d, announcements });
    return r.ok && r.state === "in" ? [r.ramadan!] : [];
  });
  add("ramadan", "Ramadan", ram.length, ram.some((r) =>
    r.start.status === "estimate" || r.end.status === "estimate"));
  const m = gulfMovingDates({ country: "ae", from, to, announcements });
  const eids = m.ok ? m.events.filter((e) => /^eid/.test(e.id)
    && e.certain.some((d) => d >= from && d <= to)) : [];
  add("eid", "Eid", days.filter((d) => eids.some((e) =>
    e.certain.includes(d))).length,
  eids.some((e) => e.status === "estimate"));
  add("summer", "the summer months", days.filter(inSummer).length);
  add("national-day", "the National Day period",
    days.filter(inNational).length);
  return out;
}
