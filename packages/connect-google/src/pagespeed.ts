// PageSpeed Insights v5 for an address and a view, from
// https://developers.google.com/speed/docs/insights/v5/get-started
// and /rest/v5/pagespeedapi/runpagespeed, read on 2026-12-06: GET
// runPagespeed with url, strategy (MOBILE or DESKTOP) and category.
// Laboratory figures come from lighthouseResult, real-visitor figures
// from loadingExperience where the answer has them. The pages show
// the key only as `key=`: this adapter sends no key unless the host
// sets `headerRead.pagespeed`, or asks for `keyless` (the page says
// the API works without a key; calls are then limited more).
import { marketingSiteAddressCheck } from "@payroll/contract";
import { marketingOk } from "@payroll/marketing/marketing";
import type { MarketingNotRead as NotRead } from "@payroll/contract";
import { refuse } from "./answer";
import { clean, webAddress } from "./clean";
import { createDoor, type GoogleOptions } from "./call";

const API = "https://pagespeedonline.googleapis.com/pagespeedonline/v5/"
  + "runPagespeed";
export type View = "mobile" | "desktop";

/** The Lighthouse audits read for their numeric value. */
export const LAB_AUDITS = ["first-contentful-paint",
  "largest-contentful-paint", "total-blocking-time",
  "cumulative-layout-shift", "speed-index"] as const;

export type FieldMetric = { percentile?: number; category?: string };

export type PageSpeedReport = {
  address: string; finalAddress?: string; view: View;
  analysedAt?: string;
  readAt: string; source: "pagespeed-insights";
  lab: { score?: number; metrics: Record<string, { value: number;
    unit?: string }> };
  field: { scope: "page" | "origin"; overall?: string;
    metrics: Record<string, FieldMetric> } | null;
  notRead: NotRead[];
};

export function pageSpeed(o: GoogleOptions & { now: () => string;
  keyless?: boolean }) {
  const door = createDoor(o);
  return { run: async (_client: string, a: { address: string;
    view: View }) => {
    const bad = check(a.address, a.view);
    if (bad) return bad;
    const url = `${API}?url=${encodeURIComponent(a.address)}&strategy=${
      a.view.toUpperCase()}&category=PERFORMANCE`;
    const r = await door.begin().get("pagespeed", url, o.keyless === true
      && !(o.headerRead?.pagespeed));
    if (!r.ok) return r;
    return marketingOk({ report: report(r.json, a, o.now()) });
  } };
}

function check(address: string, view: string) {
  if (view !== "mobile" && view !== "desktop") return refuse(
    "invalid-input", "the view is mobile or desktop");
  if (typeof address !== "string" || address.length > 2000) {
    return refuse("invalid-input", "the address is over 2,000 "
      + "characters");
  }
  const c = marketingSiteAddressCheck(address);
  if (!c.ok) return refuse("invalid-input", `the address is refused: ${
    c.why}`);
  if (new globalThis.URL(c.url).port !== "") return refuse(
    "invalid-input", "an address with a port other than the default "
    + "is refused");
  return null;
}

/** The real-visitor metric names this adapter reads: its own list,
 * never a name taken from the answer. */
export const FIELD_NAMES = ["FIRST_CONTENTFUL_PAINT_MS",
  "LARGEST_CONTENTFUL_PAINT_MS", "INTERACTION_TO_NEXT_PAINT",
  "CUMULATIVE_LAYOUT_SHIFT_SCORE", "FIRST_INPUT_DELAY_MS",
  "EXPERIMENTAL_TIME_TO_FIRST_BYTE"] as const;
const CATEGORY = ["FAST", "AVERAGE", "SLOW"];
const num = (v: unknown) => typeof v === "number" && Number.isFinite(v);

function report(j: any, a: { address: string; view: View },
  readAt: string): PageSpeedReport {
  const notRead: NotRead[] = [];
  const lh = j.lighthouseResult ?? {};
  const metrics: PageSpeedReport["lab"]["metrics"] = {};
  for (const id of LAB_AUDITS) {
    const au = lh.audits?.[id];
    const unit = clean(au?.numericUnit, 20);
    if (num(au?.numericValue)) metrics[id] = { value: au.numericValue,
      ...(unit ? { unit } : {}) };
    else notRead.push({ what: `lab ${id}`, why: "the answer did not "
      + "carry that audit" });
  }
  const score = lh.categories?.performance?.score;
  if (!num(score)) notRead.push({ what: "lab score",
    why: "the answer did not carry the performance score" });
  const at = clean(j.analysisUTCTimestamp, 40);
  const fin = webAddress(j.id);
  return { address: a.address, view: a.view, readAt,
    source: "pagespeed-insights",
    ...(fin ? { finalAddress: fin } : {}),
    ...(Number.isFinite(Date.parse(at)) ? { analysedAt: at } : {}),
    lab: { ...(num(score) ? { score } : {}), metrics },
    field: fieldOf(j, notRead), notRead };
}

function pick(j: any) {
  for (const [scope, e] of [["page", j.loadingExperience],
    ["origin", j.originLoadingExperience]] as const) {
    if (e && typeof e.metrics === "object" && e.metrics
      && Object.keys(e.metrics).length) return { scope, e };
  }
  return null;
}

function fieldOf(j: any, notRead: NotRead[]): PageSpeedReport["field"] {
  const exp = pick(j);
  if (!exp) {
    notRead.push({ what: "real-visitor figures", why: "the service "
      + "gave none for this address or its origin (it says it plans to "
      + "stop giving them in this API)" });
    return null;
  }
  const metrics: Record<string, FieldMetric> = {};
  for (const name of FIELD_NAMES) {
    const v = Object.hasOwn(exp.e.metrics, name) ? exp.e.metrics[name]
      : undefined;
    if (!v) continue;
    const cat = CATEGORY.includes(v.category) ? v.category : undefined;
    metrics[name] = { ...(num(v.percentile)
      ? { percentile: v.percentile } : {}),
    ...(cat ? { category: cat } : {}) };
  }
  const extra = Object.keys(exp.e.metrics).filter((k) =>
    !(FIELD_NAMES as readonly string[]).includes(k)).length;
  if (extra) notRead.push({ what: `${extra} real-visitor metrics`,
    why: "not on this adapter's list of names" });
  const o = clean(exp.e.overall_category, 20);
  return { scope: exp.scope, metrics,
    ...(CATEGORY.includes(o) ? { overall: o } : {}) };
}
