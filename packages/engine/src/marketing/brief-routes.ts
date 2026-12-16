// Where each open field of a client brief is answered. A "not known"
// is never left without a way to its answer: a field of the set-up
// screen, a tick box (`LEDGER.md` 4br), a point the agents take up
// with the client as the case needs (4le), or a field the agency
// works out once its own inputs are in.
// A field of a goal or budget may also be assumed (see brief-assumed).

/** How a field is answered. */
export type BriefRoute =
  | { kind: "setup-field"; label: string; assumable?: true }
  | { kind: "tick-box"; label: string }
  | { kind: "one-question"; label: string }
  | { kind: "follows"; label: string; from: readonly string[] };

const SF = (label: string, assumable?: true): BriefRoute =>
  ({ kind: "setup-field", label, ...(assumable ? { assumable } : {}) });
const TB = (label: string): BriefRoute => ({ kind: "tick-box", label });
const ONE = (label: string): BriefRoute =>
  ({ kind: "one-question", label });
const G = "goalTargetCeilingLeadDefinition";

/** Every open field of the brief and its route; `*` is a row. */
export const BRIEF_ROUTES: readonly (readonly [string, BriefRoute])[] = [
  ["snapshot.legalName", SF("Legal name")],
  ["snapshot.licenceAuthority", SF("Licence authority")],
  ["snapshot.licenceNumber", SF("Licence number")],
  ["snapshot.zone", TB("Mainland or free zone")],
  ["snapshot.address", SF("Address")],
  ["snapshot.phone", SF("Phone")],
  ["snapshot.customerLanguageShare", SF("Share of customers by language")],
  ["snapshot.contractStart", SF("Start date")],
  ["people.decisionMaker", SF("Who decides")],
  ["people.approver", SF("Who approves posts, and how fast")],
  ["people.dayToDayContact", SF("Day-to-day contact")],
  ["people.brandVoiceOwner", SF("Who owns the brand voice")],
  ["people.veto", SF("Who may veto, and on what")],
  [`${G}.baselineValue`, SF("Where the goal stands today", true)],
  [`${G}.targetValue`, SF("The goal", true)],
  [`${G}.targetDate`, SF("The date for the goal", true)],
  [`${G}.costCeiling`, SF("Most to pay for one result", true)],
  [`${G}.valueFirstVisit`, SF("Value of a first visit")],
  [`${G}.valueTwelveMonth`, SF("Value of a customer over a year")],
  [`${G}.closeRates.*.rate`, SF("Close rate at each step")],
  [`${G}.capacityCeiling`, SF("Most the business can serve a month")],
  ["budget.mediaMonthly", SF("Monthly media budget", true)],
  ["budget.vatBasis", TB("Budget includes VAT, or excludes it")],
  ["budget.agencyFee", SF("Agency fee", true)],
  ["budget.platformPayer", TB("Who pays the ad platforms")],
  ["budget.resultsBoughtAtCeiling.results", { kind: "follows",
    label: "Worked out from the budget and the ceiling",
    from: ["budget.mediaMonthly", `${G}.costCeiling`] }],
  ["budget.extraResultsNeeded.results", { kind: "follows",
    label: "Worked out from the goal and the budget",
    from: [`${G}.targetValue`, `${G}.baselineValue`] }],
  ["budget.coverage.value", { kind: "follows",
    label: "Worked out from the budget and the goal",
    from: ["budget.mediaMonthly", `${G}.targetValue`] }],
  ["budget.verdict", { kind: "follows",
    label: "Worked out from the budget and the goal",
    from: ["budget.mediaMonthly", `${G}.targetValue`] }],
  ["customers.buyerVersusUser", TB("Buyer and user: same person?")],
  ["competitors.*.siteAddress", SF("Competitor site")],
  ["offerAndSalesProcess.pricePoints.*.amount", SF("Price of each item")],
  ["offerAndSalesProcess.marginPercent", SF("Margin")],
  ["offerAndSalesProcess.whoAnswers", SF("Who answers enquiries")],
  ["offerAndSalesProcess.openingHours", SF("Opening hours")],
  ["offerAndSalesProcess.responseTime.typical", SF("Typical reply time")],
  ["offerAndSalesProcess.enquiryToSale", ONE("How an enquiry becomes a sale")],
  ["brandAndAssets.approvalRoute", SF("Approval route for content")],
  ["channelsAndHistory.ranBefore", ONE("What was tried before")],
  ["channelsAndHistory.claimedResults", ONE("Results the client was told")],
  ["baseline.numbers.*.value", { kind: "follows",
    label: "Read from the client's own connection once it is made",
    from: ["channelsAndHistory.accounts"] }],
  ["constraintsAndPermits.permits.*.status", TB("Permit held or outstanding")],
  ["constraintsAndPermits.permits.*.number", SF("Permit number")],
  ["constraintsAndPermits.capacityLimits", SF("Capacity limits")],
  ["constraintsAndPermits.blackoutDates", SF("Dates not to run")],
];

const parts = (p: string) => p.split(".");

function matches(pattern: string, path: string): boolean {
  const a = parts(pattern);
  const b = parts(path);
  return b.length >= a.length && a.every((seg, i) =>
    seg === b[i] || (seg === "*" && /^(\d+|\*)$/.test(b[i] ?? "")));
}

/** The route to the answer of a field, or undefined where none is
 * given (a fault of the data, caught by a test). A field inside a
 * routed field (`people.approver.turnaroundWorkingDays`) follows it. */
export function marketingBriefRoute(path: string): BriefRoute | undefined {
  return BRIEF_ROUTES.find(([p]) => matches(p, path))?.[1];
}

/** The ground for Arabic content (`LEDGER.md` 4bm), or none. A site
 * that has Arabic pages is not a ground, so it is not an input. */
export type ArabicGround =
  | { ground: "existing-posts"; evidence: readonly string[] }
  | { ground: "ticked-box" };

/** The ground, from the posts observed on the client's own social
 * accounts and the set-up box; `null` means English only. */
export function marketingArabicGround(i: {
  observedArabicPosts: readonly string[]; considerArabic: boolean;
}): ArabicGround | null {
  if (i.observedArabicPosts.length > 0) {
    return { ground: "existing-posts", evidence: i.observedArabicPosts };
  }
  return i.considerArabic ? { ground: "ticked-box" } : null;
}

/** The languages a plan may use: English, and Arabic on a ground. */
export function marketingPlanLanguages(ground: ArabicGround | null):
readonly ("en" | "ar")[] {
  return ground === null ? ["en"] : ["en", "ar"];
}

/** Why a plan's languages are refused, or null: Arabic with no ground
 * recorded. */
export function marketingArabicFault(languages: readonly string[],
  ground: ArabicGround | null): string | null {
  return languages.includes("ar") && ground === null
    ? "Arabic content has no recorded ground: English only" : null;
}
