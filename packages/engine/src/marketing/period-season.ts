// The known UAE seasonal effects over a span of dates (owner rule 4wk):
// Ramadan, Eid, summer and the National Day period. A season is named
// only when the dates really touch it (Ramadan only on days surely in
// it); a report never names one that does not apply. Summer is taken as
// 15 June to 15 September, a stated working convention, not a ruling.
import { gulfRamadan } from "./gulf-calendar-ramadan";
import { gulfMovingDates } from "./gulf-calendar-moving";
import { marketingAddDays } from "./figures-path";

export type Season = { id: "ramadan" | "eid" | "summer" | "national-day";
  name: string; days: number };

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
export function marketingSeasonsOver(from: string, to: string): Season[] {
  const days = span(from, to);
  const out: Season[] = [];
  const ram = days.filter((d) => {
    const r = gulfRamadan({ country: "ae", date: d });
    return r.ok && r.state === "in";
  }).length;
  if (ram > 0) out.push({ id: "ramadan", name: "Ramadan", days: ram });
  const m = gulfMovingDates({ country: "ae", from, to });
  const eid = m.ok ? days.filter((d) => m.events.some((e) => /^eid/
    .test(e.id) && e.certain.includes(d))).length : 0;
  if (eid > 0) out.push({ id: "eid", name: "Eid", days: eid });
  const s = days.filter(inSummer).length;
  if (s > 0) out.push({ id: "summer", name: "the summer months", days: s });
  const n = days.filter(inNational).length;
  if (n > 0) out.push({ id: "national-day",
    name: "the National Day period", days: n });
  return out;
}
