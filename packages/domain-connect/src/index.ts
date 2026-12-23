// Connecting the client's domain with one link (LEDGER 4mb): discover
// who holds the DNS and whether Domain Connect works there, build the
// link the client presses, fall back per provider, gate every change
// on the recorded grant, and check the live site before closing it.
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
export {
  marketingAuthorise, marketingGrantState, marketingOpenGrant,
  marketingRecordChange, marketingRevoke,
} from "./grant";
export type {
  ChangeRequest, Decision, GrantInput, GrantState,
} from "./grant";
export { marketingCloseGrant, marketingSiteCheck } from "./check";
export type { Closing, SiteCheck, SiteExpect } from "./check";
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
  marketingConnectCloudflare, marketingCfDeleteAdvice,
  MARKETING_CF_PURPOSE,
} from "./connect-cloudflare";
export type {
  Applied, CloudflareDeps, CloudflareInput, CloudflareOutcome,
} from "./connect-cloudflare";
export { marketingPutBackCloudflare } from "./put-back";
export type { PutBackAnswer } from "./put-back";
export { marketingCfVerify, marketingCfZone, MARKETING_CF_API }
  from "./cloudflare";
export type { Cf, CfAnswer } from "./cloudflare";
export { marketingSiteChanges, marketingSiteRule } from "./site-rule";
export type { SiteRecords } from "./site-rule";
export type { ExtraRule } from "./grant";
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
  MARKETING_HOSTING_ORDER, marketingHostingPaths,
} from "./assisted-path";
export type { HelpSign, HostingPath, HostingPathId } from "./assisted-path";
export {
  marketingEndLogin, marketingKeepLogin, marketingOpenLogin,
  marketingSweepLogins, MARKETING_LOGIN_HOURS,
} from "./assisted-login";
export type { Login, LoginDeps, LoginInput } from "./assisted-login";
export {
  marketingAssistedProvider, marketingPageAllowed,
  MARKETING_ASSISTED_PROVIDERS,
} from "./assisted-pages";
export type { AssistedProvider } from "./assisted-pages";
export { marketingAssistedPlan } from "./assisted-plan";
export type { AssistedAction } from "./assisted-plan";
export {
  marketingLeaks, marketingRedact, marketingRedactError,
} from "./assisted-redact";
export { marketingRunAssisted } from "./assisted-run";
export type { RunDeps, RunLog, RunResult } from "./assisted-run";
export type { AssistedPage, PageRow } from "./assisted-page";
export { marketingConnectAssisted } from "./assisted-connect";
export type {
  AssistedAnswer, AssistedReport, ConnectDeps,
} from "./assisted-connect";
export { marketingBrowserPage } from "./assisted-playwright";
