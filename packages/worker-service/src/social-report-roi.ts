// The period report of the content service, set out as results a small
// client can trust (rv-roi-content): what we posted, what the platforms
// recorded, the enquiries the client tells us about, and "not
// measurable yet" said plainly where a count cannot be known. It never
// states money earned or a return, and never says a post caused an
// enquiry. The wording is held here until the shared results wording
// (rv-k-roi) is merged. English and Arabic; Gulf dates.
import type { Totals } from "@payroll/marketing-connect-zernio";
import type { ServiceRecords } from "./records";
import type { Words } from "./schedule-order-texts";
import { adsLine } from "./ads-lines";

export const REPORTED = "period-reported";
export type Reported = { enquiries?: number; at?: string };
type Range = { from: string; to: string };
type Change = Record<keyof Totals, number | null>;

const key = (client: string, order: string, start: string) =>
  `${client}/${order}/${start}`;
const count = (v: unknown): number | undefined =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 ? v : undefined;

/** The enquiries the client told us they counted for a period. */
export async function readReported(records: ServiceRecords, client: string,
  order: string, start: string): Promise<Reported> {
  const v = await records.get<Reported>(REPORTED, key(client, order, start));
  const n = count(v?.enquiries);
  return n === undefined ? {} : { enquiries: n, at: v?.at ?? "" };
}

/** Keeps the number the client gave; a bad number is refused. */
export async function recordEnquiries(records: ServiceRecords,
  client: string, order: string, start: string, n: number, at: string):
  Promise<boolean> {
  if (count(n) === undefined) return false;
  await records.put(REPORTED, key(client, order, start),
    { enquiries: n, at });
  return true;
}

const L = (k: string, v: Record<string, string | number> = {}): Words =>
  adsLine(`social-report-roi.${k}`, v);

function reach(t: Totals, c: Change): Words {
  if (t.reach === 0) return L("reachNone");
  return c.reach === null ? L("reachAlone", { reach: t.reach })
    : L("reachChanged", { change: c.reach, reach: t.reach });
}

const clicks = (t: Totals): Words => t.posts === 0 ? L("clicksNoPosts")
  : t.clicks === 0 ? L("clicksNone") : t.clicks === 1 ? L("clickOne")
    : L("clicksMany", { n: t.clicks });

const enquiries = (r: Reported): Words => r.enquiries === undefined
  ? L("enquiriesNone") : r.enquiries === 1 ? L("enquiriesOne")
    : L("enquiriesMany", { n: r.enquiries });

/** The report: posted, recorded by the platforms, told by the client. */
export function roiReport(g: Range, t: Totals, c: Change,
  rep: Reported): Words {
  const r = reach(t, c), k = clicks(t), q = enquiries(rep);
  const base = { from: g.from, to: g.to };
  const eng = `${t.engagements} ${t.engagements === 1 ? "engagement"
    : "engagements"}`;
  return adsLine("social-report-roi.report",
    { ...base, posts: `${t.posts} ${t.posts === 1 ? "post" : "posts"}`,
      reach: r.en, eng, clicks: k.en, enq: q.en },
    { ...base, posts: t.posts, reach: r.ar, eng: t.engagements,
      clicks: k.ar, enq: q.ar });
}
