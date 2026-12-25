import { MARKETING_RUNAWAY_ITEMS, MARKETING_URL_CHARS }
  from "@payroll/contract";
// The UTM builder and checker. A link is tagged from the campaign
// name, the placement and the variant; source and medium come from
// the campaign's channel, so one name gives one tag. Rules:
// skills/measurement/utm-convention.md (verified 2026-12-06), which
// rests on Google's campaign URL builder page: values are case
// sensitive, so lowercase is the rule, and source, medium and
// campaign are the minimum set. Read again 2026-12-10 for the
// parameter names only.
import { z } from "zod";
import { amRead, amRefuse } from "./admath-input";
import type { MarketingAdMathRefusal } from "./admath-input";
import { marketingCheckName } from "./utm-names";
import { MARKETING_UTM_PLACEMENTS, MARKETING_UTM_ROUTES } from "./utm-lists";

const value = z.string().regex(/^[a-z0-9]+([_-][a-z0-9]+)*$/,
  "lowercase letters, digits, hyphens and underscores only");
const Input = z.strictObject({
  url: z.url({ protocol: /^https?$/ }).max(MARKETING_URL_CHARS), // bound: url
  // bound: platform: GA4 cuts a parameter value at 100
  campaign: z.string().min(1).max(100),
  placement: z.enum(MARKETING_UTM_PLACEMENTS),
  variant: z.string().regex(/^v\d+$/, "v and a number, like v2"),
  /** `paid` (default) or `organic` for a link in an unpaid post. */
  kind: z.enum(["paid", "organic"]).default("paid"),
  /** The sender, where the channel does not name it (email, sms) or
   * to pick instagram for a Meta link. */
  source: value.optional(),
  /** The ad's name, which is then the content value. */
  // bound: platform: GA4 cuts a parameter value at 100
  ad: z.string().min(1).max(100).optional(),
  term: value.optional(),
  id: value.optional(),
  clients: z.array(z.string()).max(MARKETING_RUNAWAY_ITEMS).optional(),
});
/** What a tagged link is built from. */
export type MarketingUtmInput = z.input<typeof Input>;

/** The parameters and the finished link. */
export type MarketingUtm = { ok: true; url: string;
  params: Record<string, string> };

const PERSONAL = /@|\b\d{7,}\b/;

function link(i: z.infer<typeof Input>):
  { u: URL } | MarketingAdMathRefusal {
  const u = new URL(i.url);
  if ([...u.searchParams.keys()].some((k) => k.startsWith("utm_"))) {
    return amRefuse("invalid-request", "the link already carries "
      + "utm_ parameters: tag a clean link");
  }
  if (PERSONAL.test(u.search)) {
    return amRefuse("invalid-request", "the link's query looks like it "
      + "holds personal data: none goes in a URL");
  }
  return { u };
}

function route(i: z.infer<typeof Input>, channel: string):
  { source: string; medium: string } | MarketingAdMathRefusal {
  const r = MARKETING_UTM_ROUTES[channel];
  const medium = r === undefined ? null : r[i.kind];
  if (!r || medium === null) {
    return amRefuse("invalid-request", `${channel} links are not tagged:`
      + " organic search is never tagged, and an organic Google link has"
      + " no medium to give");
  }
  const source = i.source ?? r.source;
  if (!source) {
    return amRefuse("invalid-request", `a ${channel} link needs its `
      + "sender as source (the platform's name, like newsletter)");
  }
  return { source, medium };
}

/** Tags a link from its campaign name, placement and variant. The
 * campaign name must pass the naming rule; content is the ad name, or
 * placement and variant joined; term only on a Google link. */
export function marketingBuildUtm(input: unknown):
  MarketingUtm | MarketingAdMathRefusal {
  const r = amRead(Input, input);
  if (!r.ok) return r;
  const i = r.data;
  const name = marketingCheckName("campaign", i.campaign,
    i.clients ? { clients: i.clients } : {});
  if (!name.ok) {
    return amRefuse("invalid-request", "the campaign name breaks the "
      + `naming rule: ${name.faults[0]?.message ?? "see the name"}`);
  }
  const channel = name.fields.channel as string;
  const l = link(i);
  if ("ok" in l) return l;
  const rt = route(i, channel);
  if ("ok" in rt) return rt;
  if (i.term !== undefined && channel !== "goog") {
    return amRefuse("invalid-request", "a term goes on search links "
      + "only");
  }
  const params: Record<string, string> = { utm_source: rt.source,
    utm_medium: rt.medium, utm_campaign: i.campaign,
    utm_content: i.ad ?? `${i.placement}_${i.variant}` };
  if (i.term !== undefined) params.utm_term = i.term;
  if (i.id !== undefined) params.utm_id = i.id;
  for (const [k, v] of Object.entries(params)) l.u.searchParams.set(k, v);
  return { ok: true, url: l.u.toString(), params };
}

/** One fault of a tagged link. */
export type MarketingUtmFault = { param: string; code: string;
  message: string };

/** Reads a tagged link and names each fault: a missing minimum
 * parameter, a value that is not lowercase ASCII, a space, personal
 * data. An untagged link is reported as such, not as faults. */
export function marketingCheckUtm(url: string):
  { tagged: boolean; params: Record<string, string>;
    faults: MarketingUtmFault[] } {
  let u: URL;
  try { u = new URL(url); } catch {
    return { tagged: false, params: {}, faults: [{ param: "url",
      code: "unreadable", message: "the link cannot be read" }] };
  }
  const params: Record<string, string> = {};
  u.searchParams.forEach((v, k) => {
    if (k.startsWith("utm_")) params[k] = v;
  });
  const faults: MarketingUtmFault[] = [];
  if (Object.keys(params).length === 0) {
    return { tagged: false, params, faults };
  }
  for (const k of ["utm_source", "utm_medium", "utm_campaign"]) {
    if (!params[k]) faults.push({ param: k, code: "missing",
      message: `${k} is part of the minimum set` });
  }
  for (const [k, v] of Object.entries(params)) {
    if (v !== v.toLowerCase()) faults.push({ param: k, code: "case",
      message: "values are case sensitive: use lowercase" });
    if (/[^\x20-\x7e]|\s/.test(v)) faults.push({ param: k,
      code: "not-plain", message: "no spaces or non-ASCII text" });
    if (PERSONAL.test(v)) faults.push({ param: k, code: "personal",
      message: "this looks like personal data" });
  }
  return { tagged: true, params, faults };
}
