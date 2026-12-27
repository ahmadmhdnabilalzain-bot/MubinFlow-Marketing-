// What the later steps use of the client's, and the intake line that
// holds it (5dq: nothing new is asked after payment). A step that reads
// something of the client's with no entry here fails intake-walk.test.
import type { MarketingIntakeService } from "@payroll/contract";

export type Held = { line: string; in?: MarketingIntakeService[] };
/** Not a line: ours to work out, with why. */
export type Ours = { ours: string };
export type Walk = Record<string, Held | Ours>;

const PAID: MarketingIntakeService[] = ["paid", "paid-social",
  "paid-search"];
const SEARCH: MarketingIntakeService[] = ["search-optimisation",
  "search-keywords"];
const logo = (line: string): Held => ({ line, in: ["logo-identity"] });
const social = (line: string): Held =>
  ({ line, in: ["organic-social"] });
const paid = (line: string): Held => ({ line, in: PAID });
const seo = (line: string): Held =>
  ({ line, in: ["search-optimisation"] });
const ads = (line: string): Held => ({ line, in: ["paid"] });
const line = (l: string): Held => ({ line: l });

/** Answers code reads back from the conversation. */
export const FLOOR: Walk = {
  language: line("language"), contact: line("contact"),
  offer: line("offer"), goal: line("goal"), whyUs: line("whyUs"),
  feel: line("feel"), legalName: line("legalName"),
  publicAddress: line("publicAddress"), publicPhone: line("publicPhone"),
  publicEmail: line("publicEmail"), services: line("services"),
  logoFiles: line("logoFiles"), references: line("references"),
  names: logo("names"), website: logo("website"), about: logo("about"),
  aboutAr: logo("aboutAr"), servicesAr: logo("servicesAr"),
  addressAr: logo("addressAr"), authorityAr: logo("authorityAr"),
  licenceNumber: logo("licenceNumber"), stampYes: logo("stampYes"),
  wordingApproved: logo("wordingApproved"),
  site: { line: "site", in: ["website", ...SEARCH] },
  testimonials: { line: "testimonials", in: ["website"] },
  notReady: line("notReady"),
  action: { line: "action", in: ["website"] },
};

/** The ad forms' needs, one platform question each. */
export const ADS_NEED: Walk = {
  "meta-page": ads("metaPage"), "tiktok-identity": ads("tiktokIdentity"),
  "snapchat-profile": ads("snapchatProfile"),
  "linkedin-page": ads("linkedinPage"),
  "linkedin-admin": ads("linkedinPage"),
  "youtube-film": ads("youtubeFilm"), "youtube-own": ads("youtubeFilm"),
  "youtube-site": ads("youtubeFilm"), "x-payment": ads("xPayment"),
  "reddit-pixel": ads("redditSetup"),
  "reddit-profile": ads("redditSetup"),
};

export const ADS_FORM: Walk = {
  platforms: ads("channels"), goal: ads("goal"), emirates: ads("emirates"),
  languages: ads("language"), monthlyAdBudgetAed: ads("budget"),
  tier: ads("tier"), destination: ads("destination"),
  accounts: ads("adAccounts"),
};

export const SOCIAL_FORM: Walk = {
  platforms: social("channels"), goal: social("goal"),
  package: social("package"), firstDay: social("firstPiece"),
  videoSplit: social("videoSplit"), languages: social("language"),
  dialect: social("language"), material: social("media"),
  music: social("music"), voiceover: social("voice"),
  notes: { ours: "a free note; holds no fact a step depends on" },
};

export const SEO_FORM: Walk = {
  site: seo("site"), areas: seo("locations"), goals: seo("goal"),
  languages: seo("language"),
  sector: { ours: "asked first and kept as the order's sector" },
};

const mine = (why: string): Ours => ({ ours: why });
const work = mine("the agency works it out from the lines above");

/** The client brief every later seat reads (the template's keys). */
export const BRIEF: Walk = {
  sectorWords: mine("asked first and kept as the order's sector"),
  sector: mine("asked first and kept as the order's sector"),
  sectorNew: work,
  "snapshot.legalName": line("legalName"),
  "snapshot.tradeName": line("tradeName"),
  "snapshot.licenceAuthority": line("licence"),
  "snapshot.licenceNumber": line("licence"),
  "snapshot.zone": line("zone"),
  "snapshot.address": line("publicAddress"),
  "snapshot.phone": line("publicPhone"),
  "snapshot.website": { line: "site", in: ["website", ...SEARCH] },
  "snapshot.business": line("offer"),
  "snapshot.markets": paid("emirates"),
  "snapshot.customerLanguages": line("language"),
  "snapshot.customerLanguageShare": line("language"),
  "snapshot.serviceLines": line("services"),
  "snapshot.contractStart": line("launch"),
  "snapshot.businessModel": line("offer"),
  "snapshot.revenueDrivers": line("offer"),
  "people.decisionMaker": line("approver"),
  "people.approver": line("approver"),
  "people.dayToDayContact": line("contact"),
  "people.brandVoiceOwner": line("approver"),
  "people.veto": line("approver"),
  "businessGoal.quote": line("goal"),
  "businessGoal.successAtDay90": line("goal"),
  "goalTargetCeilingLeadDefinition.metric": line("measure"),
  "goalTargetCeilingLeadDefinition.baselineValue": line("measure"),
  "goalTargetCeilingLeadDefinition.baselineSource": line("measure"),
  "goalTargetCeilingLeadDefinition.targetValue": line("goal"),
  "goalTargetCeilingLeadDefinition.targetDate": line("goal"),
  "goalTargetCeilingLeadDefinition.costCeiling": paid("budget"),
  "goalTargetCeilingLeadDefinition.resultDefinition": line("measure"),
  "goalTargetCeilingLeadDefinition.leadDefinition": line("measure"),
  "goalTargetCeilingLeadDefinition.valueFirstVisit": paid("promote"),
  "goalTargetCeilingLeadDefinition.valueTwelveMonth": paid("promote"),
  "goalTargetCeilingLeadDefinition.closeRates": paid("answering"),
  "goalTargetCeilingLeadDefinition.capacityCeiling": paid("capacity"),
  "budget.mediaMonthly": paid("budget"),
  "budget.vatBasis": paid("budget"),
  "budget.agencyFee": mine("our price, set by the quote"),
  "budget.platformPayer": paid("budget"),
  "budget.resultsBoughtAtCeiling": work,
  "budget.extraResultsNeeded": work,
  "budget.coverage": work,
  "budget.verdict": work,
  "customers.idealCustomerWho": line("buyer"),
  "customers.idealCustomerWhere": line("buyer"),
  "customers.idealCustomerLanguage": line("language"),
  "customers.idealCustomerTrigger": line("worries"),
  "customers.idealCustomerObjection": line("worries"),
  "customers.secondSegment": line("buyer"),
  "customers.buyerVersusUser": line("buyer"),
  "customers.sourceOfClaims": work,
  "customers.statedBy": work,
  "positioning.buyer": line("buyer"), "positioning.today": line("today"),
  "positioning.cost": line("annoys"),
  "positioning.difference": line("whyUs"),
  "positioning.access": line("buyer"), "positioning.proof": line("proof"),
  "positioning.notYet": line("notReady"),
  orderAnswers: mine("the order's signed lines, put by the code"),
  competitors: line("rivals"),
  "offerAndSalesProcess.pricePoints": paid("promote"),
  "offerAndSalesProcess.marginPercent": paid("promote"),
  "offerAndSalesProcess.enquiryChannels": paid("answering"),
  "offerAndSalesProcess.whoAnswers": paid("answering"),
  "offerAndSalesProcess.openingHours": line("hours"),
  "offerAndSalesProcess.responseTime": paid("answering"),
  "offerAndSalesProcess.enquiryToSale": paid("answering"),
  "offerAndSalesProcess.heroStock": line("offer"),
  "offerAndSalesProcess.offerTerms": line("offer"),
  "offerAndSalesProcess.competitivePosition": work,
  "offerAndSalesProcess.categoryConventions": work,
  "brandAndAssets.inventoryResultPerAsset": line("logoFiles"),
  "brandAndAssets.toneOfVoiceObserved": line("feel"),
  "brandAndAssets.approvalRoute": line("approver"),
  "brandAndAssets.reputation": mine("read from public reviews"),
  "brandAndAssets.strategicPriorities": line("goal"),
  "brandAndAssets.forbiddenClaims": line("never"),
  "channelsAndHistory.accounts": line("accessGiver"),
  "channelsAndHistory.ranBefore": line("tried"),
  "channelsAndHistory.claimedResults": line("tried"),
  "channelsAndHistory.neverTried": line("tried"),
  "channelsAndHistory.conversionEvents": paid("tracking"),
  "baseline.takenOn": work, "baseline.numbers": work,
  "constraintsAndPermits.permits": line("licence"),
  "constraintsAndPermits.claimsRestrictions": line("never"),
  "constraintsAndPermits.seasonality": line("launch"),
  "constraintsAndPermits.capacityLimits": paid("capacity"),
  "constraintsAndPermits.blackoutDates": line("launch"),
  questionsForClient: mine("must end empty: every line is in hand first"),
};
