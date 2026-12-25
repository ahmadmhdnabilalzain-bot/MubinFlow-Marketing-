// A search campaign plan, and the reasons a plan is not ready. A plan
// is data: nothing here sends anything. Limits are Google's for
// responsive search ads (3 to 15 headlines of 30 characters, 2 to 4
// descriptions of 90) and are checked before any change is written.
export type Match = "EXACT" | "PHRASE" | "BROAD";
export type PlanKeyword = { text: string; match: Match };
export type PlanAd = { headlines: string[]; descriptions: string[];
  finalUrl: string; path1?: string; path2?: string };
export type PlanAdGroup = { name: string; cpcBid?: number;
  keywords: PlanKeyword[]; ads: PlanAd[] };
export type PlanSitelink = { text: string; line1?: string;
  line2?: string; finalUrl: string };
export type Plan = {
  customer: string; currency: string;
  campaign: { name: string; dailyBudget: number;
    bidding: "MAXIMIZE_CONVERSIONS" | "MANUAL_CPC" | "MAXIMIZE_CLICKS";
    /** Geo target constant ids, e.g. 2784 for the UAE. */
    locations: string[]; /** Language constant ids, e.g. 1019 Arabic. */
    languages: string[];
    /** The last day it may run, `YYYY-MM-DD` in the account's zone. */
    endDate?: string;
    /** The first day it may run, `YYYY-MM-DD` in the account's zone. */
    startDate?: string };
  adGroups: PlanAdGroup[];
  negatives: PlanKeyword[];
  sitelinks?: PlanSitelink[]; callouts?: string[];
};

export const AD_LIMITS = { headlines: [3, 15], headlineChars: 30,
  descriptions: [2, 4], descriptionChars: 90, calloutChars: 25,
  sitelinkChars: 25, sitelinkLineChars: 35, keywordChars: 80 } as const;

const ID = /^\d{1,15}$/;
/** The Google geo target constant of the UAE (LEDGER 4fq). */
const UAE_LOCATION = "2784";
const URL_OK = /^https?:\/\/[^\s]+$/;
const dup = (xs: string[]) => xs.length !== new Set(
  xs.map((x) => x.trim().toLowerCase())).size;

function adWhy(a: PlanAd, at: string): string[] {
  const out: string[] = [];
  const [h0, h1] = AD_LIMITS.headlines, [d0, d1] = AD_LIMITS.descriptions;
  if (a.headlines.length < h0 || a.headlines.length > h1) out.push(
    `${at}: an ad has ${h0} to ${h1} headlines`);
  if (a.descriptions.length < d0 || a.descriptions.length > d1) out.push(
    `${at}: an ad has ${d0} to ${d1} descriptions`);
  if (a.headlines.some((h) => [...h].length > AD_LIMITS.headlineChars)
    || a.headlines.some((h) => h.trim() === "")) out.push(
    `${at}: a headline is empty or over ${AD_LIMITS.headlineChars} `
    + "characters");
  if (a.descriptions.some((d) => [...d].length
    > AD_LIMITS.descriptionChars || d.trim() === "")) out.push(
    `${at}: a description is empty or over `
    + `${AD_LIMITS.descriptionChars} characters`);
  if (dup(a.headlines) || dup(a.descriptions)) out.push(
    `${at}: two lines of an ad are the same`);
  if (!URL_OK.test(a.finalUrl)) out.push(`${at}: the final address `
    + "is not an http or https address");
  return out;
}

function groupWhy(g: PlanAdGroup, i: number): string[] {
  const at = `ad group ${i + 1} (${g.name})`;
  const out: string[] = [];
  if (g.name.trim() === "") out.push(`${at}: no name`);
  if (g.keywords.length === 0) out.push(`${at}: no keywords`);
  if (g.ads.length === 0) out.push(`${at}: no ad`);
  if (g.keywords.some((k) => k.text.trim() === ""
    || [...k.text].length > AD_LIMITS.keywordChars)) out.push(
    `${at}: a keyword is empty or too long`);
  if (g.cpcBid !== undefined && !(Number.isFinite(g.cpcBid)
    && g.cpcBid > 0)) out.push(`${at}: a bid is a sum above zero`);
  if (g.keywords.some((k) => k.match === "BROAD") && g.cpcBid
    === undefined) out.push(`${at}: broad match with no bid ceiling `
    + "can spend freely; say a bid");
  g.ads.forEach((a) => out.push(...adWhy(a, at)));
  return out;
}

const over = (t: string, n: number) => t.trim() === "" || [...t].length > n;

/** The negatives, sitelinks and callouts, against Google's limits. */
function extrasWhy(p: Plan): string[] {
  const out: string[] = [];
  const L = AD_LIMITS;
  if (p.negatives.some((n) => over(n.text, L.keywordChars))) out.push(
    `a campaign negative is empty or over ${L.keywordChars} characters`);
  if ((p.callouts ?? []).some((t) => over(t, L.calloutChars))) out.push(
    `a callout is empty or over ${L.calloutChars} characters`);
  for (const s of p.sitelinks ?? []) {
    if (over(s.text, L.sitelinkChars) || [s.line1, s.line2].some((l) =>
      l !== undefined && [...l].length > L.sitelinkLineChars)) out.push(
      `sitelink "${s.text}" has a title over ${L.sitelinkChars} or a `
      + `line over ${L.sitelinkLineChars} characters, or none`);
    if (!URL_OK.test(s.finalUrl)) out.push(`sitelink "${s.text}": the `
      + "final address is not an http or https address");
  }
  return out;
}

/** Everything wrong with a plan, in plain words; empty when ready. */
export function planWhy(p: Plan): string[] {
  const out: string[] = [];
  if (!ID.test(p.customer)) out.push("the account number is digits "
    + "only, no hyphens");
  if (!/^[A-Z]{3}$/.test(p.currency)) out.push("the currency is a "
    + "three-letter code");
  const c = p.campaign;
  if (c.name.trim() === "") out.push("the campaign has no name");
  if (!(Number.isFinite(c.dailyBudget) && c.dailyBudget > 0)) out.push(
    "the daily budget is a sum above zero");
  if (c.locations.length === 0) out.push("no location is chosen");
  if (c.locations.some((l) => !ID.test(l))) out.push(
    "a location is a constant id of digits");
  if (c.locations.some((l) => l !== UAE_LOCATION)) out.push(
    "a location is outside the UAE; only the UAE (2784) is served");
  if (c.languages.some((l) => !ID.test(l))) out.push(
    "a language is a constant id of digits");
  if (c.startDate !== undefined && !/^\d{4}-\d\d-\d\d$/
    .test(c.startDate)) out.push("the first day is YYYY-MM-DD");
  if (c.endDate !== undefined && !/^\d{4}-\d\d-\d\d$/.test(c.endDate)) {
    out.push("the last day is a day, YYYY-MM-DD");
  }
  if (p.adGroups.length === 0) out.push("the plan has no ad group");
  p.adGroups.forEach((g, i) => out.push(...groupWhy(g, i)));
  out.push(...extrasWhy(p));
  if (dup(p.adGroups.map((g) => g.name))) out.push(
    "two ad groups share a name");
  return out;
}
