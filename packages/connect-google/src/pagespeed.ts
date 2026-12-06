// PageSpeed Insights v5 for an address and a view, from
// https://developers.google.com/speed/docs/insights/v5/get-started
// and /rest/v5/pagespeedapi/runpagespeed, read on 2026-12-06: GET
// runPagespeed with url, strategy (MOBILE or DESKTOP) and category.
// Laboratory figures come from lighthouseResult, real-visitor figures
// from loadingExperience where the answer has them. The pages show
// the key only as `key=`: this adapter sends no key unless the host
// sets `headerRead.pagespeed`, or asks for `keyless` (the page says
// the API works without a key; calls are then limited more).
import { marketingOk } from "@payroll/marketing/marketing";
import type { MarketingNotRead as NotRead } from "@payroll/contract";
import { refuse } from "./answer";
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
  address: string; finalAddress?: string; view: View; analysedAt: string;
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
    const r = await door.get("pagespeed", url, o.keyless === true
      && !(o.headerRead?.pagespeed));
    if (!r.ok) return r;
    return marketingOk({ report: report(r.json, a, o.now()) });
  } };
}

function check(address: string, view: string) {
  if (view !== "mobile" && view !== "desktop") return refuse(
    "invalid-input", "the view is mobile or desktop");
  try {
    const u = new globalThis.URL(address);
    if ((u.protocol !== "https:" && u.protocol !== "http:")
      || u.username || u.password) throw new Error("no");
  } catch {
    return refuse("invalid-input", "the address is an http or https "
      + "address with no sign-in in it");
  }
  return null;
}

function report(j: any, a: { address: string; view: View },
  readAt: string): PageSpeedReport {
  const notRead: NotRead[] = [];
  const lh = j.lighthouseResult ?? {};
  const metrics: PageSpeedReport["lab"]["metrics"] = {};
  for (const id of LAB_AUDITS) {
    const au = lh.audits?.[id];
    if (typeof au?.numericValue === "number") metrics[id] = {
      value: au.numericValue,
      ...(au.numericUnit ? { unit: String(au.numericUnit) } : {}) };
    else notRead.push({ what: `lab ${id}`, why: "the answer did not "
      + "carry that audit" });
  }
  const score = lh.categories?.performance?.score;
  if (typeof score !== "number") notRead.push({ what: "lab score",
    why: "the answer did not carry the performance score" });
  const field = fieldOf(j, notRead);
  return { address: a.address, view: a.view, readAt,
    source: "pagespeed-insights",
    ...(j.id ? { finalAddress: String(j.id) } : {}),
    analysedAt: String(j.analysisUTCTimestamp ?? ""),
    lab: { ...(typeof score === "number" ? { score } : {}), metrics },
    field, notRead };
}

function fieldOf(j: any, notRead: NotRead[]): PageSpeedReport["field"] {
  const own = j.loadingExperience;
  const exp = own?.metrics && Object.keys(own.metrics).length
    ? { scope: "page" as const, e: own }
    : j.originLoadingExperience?.metrics
      && Object.keys(j.originLoadingExperience.metrics).length
      ? { scope: "origin" as const, e: j.originLoadingExperience }
      : null;
  if (!exp) {
    notRead.push({ what: "real-visitor figures", why: "the service "
      + "gave none for this address or its origin (it says it plans to "
      + "stop giving them in this API)" });
    return null;
  }
  const metrics: Record<string, FieldMetric> = {};
  for (const [k, v] of Object.entries(exp.e.metrics as Record<string,
    any>)) {
    metrics[k] = { ...(typeof v?.percentile === "number"
      ? { percentile: v.percentile } : {}),
    ...(typeof v?.category === "string" ? { category: v.category }
      : {}) };
  }
  return { scope: exp.scope, metrics,
    ...(exp.e.overall_category ? { overall: String(
      exp.e.overall_category) } : {}) };
}
