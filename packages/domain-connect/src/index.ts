// Connecting the client's domain with one link (LEDGER 4mb): discover
// who holds the DNS and whether Domain Connect works there, build the
// link the client presses, fall back per provider, and check the live
// site. We hold no access to their DNS or host (4rz).
// The template in templates/ is not submitted to any provider.
export { dohLookup } from "./doh";
export type { Lookup } from "./doh";
export { PROVIDERS, providerOf } from "./providers";
export type { Provider, ProviderId } from "./providers";
export {
  MARKETING_TEMPLATE, MARKETING_TEMPLATE_FILE,
} from "./template";
export type { MarketingTemplate } from "./template";
export { marketingDiscover } from "./discover";
export type { DcSettings, Discovery, TemplateState } from "./discover";
export { marketingCheckReturn, marketingGrantLink } from "./link";
export type {
  GrantLink, LinkContext, PendingGrant, ReturnCheck,
} from "./link";
export { marketingRoute, MARKETING_DONE_BUTTON } from "./route";
export type { Route, RouteInput } from "./route";
export { marketingSiteCheck } from "./check";
export type { SiteCheck, SiteExpect } from "./check";
export { marketingLiveHttp } from "./http";
export {
  marketingConnectNext, marketingGuideFor, marketingHostingNext,
} from "./hosting-next";
export type { HostingDeps, HostingNext, SetupGuide } from "./hosting-next";
export {
  marketingNewSigningKey, marketingPublicKeyTxt, marketingSignLink,
  marketingVerifyLink, MARKETING_KEY_LABEL,
} from "./sign";
export {
  marketingGuideByNameServers, marketingProviderId, marketingScreensManifest,
  marketingSetupGuide, MARKETING_GUIDES,
} from "./guide";
export type { GuideOptions, GuideResult } from "./guide";
export type { Guide, GuideRecord, GuideStep, Lang } from "./guide-types";
export { marketingOffer } from "./offer";
export type { MarketingOffer, Offer } from "./offer";
export { marketingPlainArabicLines, marketingPlainProblems } from "./plain";
export {
  HOLDING_LINES, marketingCommonArabicLines, marketingGuideArabicLines,
  marketingGuideArabicServed, RENDER_LABELS,
} from "./guide-arabic";
export type { ArabicRecords } from "./guide-arabic";
export { MARKETING_ARABIC_RECORDS } from "./guide-records";
export {
  marketingDraftFromJson, marketingDraftGuide, marketingDraftToJson,
} from "./guide-draft";
export {
  marketingKeptGuides, marketingGuideSentence, marketingNeedGuide,
  MARKETING_GUIDE_ROUNDS, MARKETING_GUIDE_SENTENCES,
} from "./guide-task";
export type { NeedGuide } from "./guide-task";
export { marketingGuideProblems } from "./guide-check";
export type { GuidePage } from "./guide-check";
export { marketingBuildGuide, MARKETING_GUIDE_ROLES } from "./guide-build";
export type {
  BuildGuideDeps, GuideArabicGate, GuideChecker, GuideDrafter,
  GuideDrafterInput,
} from "./guide-build";
export {
  marketingHostingPack, marketingPackArabicLines,
  marketingPackCompany, marketingPackProblem,
} from "./hosting";
export type { PackOptions, PackResult } from "./hosting";
export type { DomainCompany, FilesHost, PackInput } from "./hosting-types";
export { marketingDeliveryInput, marketingDeliveryPack }
  from "./hosting-delivery";
export type { DeliveryAnswer, PrintPdf } from "./hosting-delivery";
// the delivery stop lives with the delivery (5cr)
export { marketingHostingMissing } from "@payroll/marketing/marketing";
