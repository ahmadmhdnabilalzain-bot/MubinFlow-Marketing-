// A dry run: every change a plan would make, as the operations the
// Google Ads API takes, in order, with temporary resource names. This
// file never sends. The connector's own gate (gads-auth.ts) refuses
// anything but the two read calls, so a change leaves this module
// only as data for a person or a later, separately approved writer.
import { planWhy, type Match, type Plan, type PlanAd } from "./gads-plan";

export type Change = { step: number; kind: string; summary: string;
  operation: Record<string, unknown> };
export type DryRun = { applied: false; ready: boolean;
  problems: string[]; changes: Change[] };

const micros = (n: number) => String(Math.round(n * 1e6));
const root = (c: string) => `customers/${c}`;
const geo = (id: string) => `geoTargetConstants/${id}`;
const lang = (id: string) => `languageConstants/${id}`;

function biddingOf(b: Plan["campaign"]["bidding"]) {
  if (b === "MAXIMIZE_CONVERSIONS") return { maximizeConversions: {} };
  if (b === "MAXIMIZE_CLICKS") return { targetSpend: {} };
  return { manualCpc: {} };
}

/** The keyword text, matching the match type's meaning. */
export function keywordOp(parent: string, text: string, match: Match,
  negative: boolean) {
  return { adGroupCriterion: { adGroup: parent, negative,
    status: "ENABLED", keyword: { text, matchType: match } } };
}

function adOp(group: string, a: PlanAd) {
  const pin = (t: string) => ({ text: t });
  return { adGroupAd: { adGroup: group, status: "PAUSED", ad: {
    finalUrls: [a.finalUrl],
    responsiveSearchAd: { headlines: a.headlines.map(pin),
      descriptions: a.descriptions.map(pin),
      ...(a.path1 ? { path1: a.path1 } : {}),
      ...(a.path2 ? { path2: a.path2 } : {}) } } } };
}

/** What the plan would create; nothing is sent. */
export function buildPlan(p: Plan): DryRun {
  const problems = planWhy(p);
  if (problems.length > 0) {
    return { applied: false, ready: false, problems, changes: [] };
  }
  const cs: Change[] = [];
  const add = (kind: string, summary: string, operation: object) =>
    cs.push({ step: cs.length + 1, kind, summary,
      operation: operation as Record<string, unknown> });
  const c = p.campaign, cust = root(p.customer);
  const budget = `${cust}/campaignBudgets/-1`;
  const camp = `${cust}/campaigns/-2`;
  add("budget", `daily budget ${c.dailyBudget} ${p.currency}`,
    { campaignBudgetOperation: { create: { resourceName: budget,
      name: `${c.name} budget`, amountMicros: micros(c.dailyBudget),
      deliveryMethod: "STANDARD", explicitlyShared: false } } });
  add("campaign", `search campaign "${c.name}", created PAUSED`,
    { campaignOperation: { create: { resourceName: camp, name: c.name,
      status: "PAUSED", advertisingChannelType: "SEARCH",
      campaignBudget: budget, ...biddingOf(c.bidding),
      // v23 and later name the end `endDateTime` (read 2026-12-23).
      // never served before the approved first day
      ...(c.startDate ? { startDateTime: `${c.startDate} 00:00:00` } : {}),
      ...(c.endDate ? { endDateTime: `${c.endDate} 23:59:59` } : {}),
      // People in the place only: never those just interested in it.
      geoTargetTypeSetting: { positiveGeoTargetType: "PRESENCE" },
      networkSettings: { targetGoogleSearch: true,
        targetSearchNetwork: false, targetContentNetwork: false } } } });
  c.locations.forEach((l) => add("location",
    `target location ${l}`, { campaignCriterionOperation: { create: {
      campaign: camp, location: { geoTargetConstant: geo(l) } } } }));
  c.languages.forEach((l) => add("language", `target language ${l}`,
    { campaignCriterionOperation: { create: { campaign: camp,
      language: { languageConstant: lang(l) } } } }));
  groups(p, cust, camp, add);
  p.negatives.forEach((n) => add("negative", `campaign negative `
    + `${n.match.toLowerCase()} "${n.text}"`,
    { campaignCriterionOperation: { create: { campaign: camp,
      negative: true, keyword: { text: n.text, matchType: n.match } } } }));
  extras(p, camp, add);
  return { applied: false, ready: true, problems: [], changes: cs };
}

type Add = (kind: string, summary: string, op: object) => void;

function groups(p: Plan, cust: string, camp: string, add: Add) {
  p.adGroups.forEach((g, i) => {
    const ref = `${cust}/adGroups/-${10 + i}`;
    add("ad-group", `ad group "${g.name}"`, { adGroupOperation: {
      create: { resourceName: ref, name: g.name, campaign: camp,
        type: "SEARCH_STANDARD", status: "ENABLED", ...(g.cpcBid
          ? { cpcBidMicros: micros(g.cpcBid) } : {}) } } });
    g.keywords.forEach((k) => add("keyword", `${k.match.toLowerCase()} `
      + `keyword "${k.text}" in "${g.name}"`, { adGroupCriterionOperation:
      { create: keywordOp(ref, k.text, k.match, false)
        .adGroupCriterion } }));
    g.ads.forEach((a) => add("ad", `responsive search ad in "${g.name}"`
      + `, ${a.headlines.length} headlines, ${a.descriptions.length} `
      + "descriptions, created PAUSED", { adGroupAdOperation: {
      create: adOp(ref, a).adGroupAd } }));
  });
}

function extras(p: Plan, camp: string, add: Add) {
  (p.sitelinks ?? []).forEach((s) => add("sitelink", `sitelink "${s.text}"`,
    { assetOperation: { create: { finalUrls: [s.finalUrl], sitelinkAsset: {
      linkText: s.text, description1: s.line1 ?? "",
      description2: s.line2 ?? "" } } }, linkTo: camp }));
  (p.callouts ?? []).forEach((t) => add("callout", `callout "${t}"`,
    { assetOperation: { create: { calloutAsset: { calloutText: t } } },
      linkTo: camp }));
}
