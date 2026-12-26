// The period report of the content service, set out as results a small
// client can trust (rv-roi-content): what we posted, what the platforms
// recorded, and "not measurable yet" said plainly where a count cannot
// be known, enquiries among them. It never
// states money earned or a return, and never says a post caused an
// enquiry. The wording is held here until the shared results wording
// (rv-k-roi) is merged. English and Arabic; Gulf dates.
import type { Totals } from "@payroll/marketing-connect-zernio";
import type { Words } from "./schedule-order-texts";
import { adsLine } from "./ads-lines";

type Range = { from: string; to: string };
type Change = Record<keyof Totals, number | null>;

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

/** The report: posted, recorded by the platforms, and what is not known. */
export function roiReport(g: Range, t: Totals, c: Change): Words {
  const r = reach(t, c), k = clicks(t), q = L("enquiriesNone");
  const base = { from: g.from, to: g.to };
  const eng = `${t.engagements} ${t.engagements === 1 ? "engagement"
    : "engagements"}`;
  return adsLine("social-report-roi.report",
    { ...base, posts: `${t.posts} ${t.posts === 1 ? "post" : "posts"}`,
      reach: r.en, eng, clicks: k.en, enq: q.en },
    { ...base, posts: t.posts, reach: r.ar, eng: t.engagements,
      clicks: k.ar, enq: q.ar });
}
