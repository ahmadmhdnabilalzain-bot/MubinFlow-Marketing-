// The ports of the ads management order (LEDGER 4un). The machine
// (`ads-order.ts`) knows only these doors; each later unit implements
// ONE door and touches no shared file:
//
//   AdsAccountsPort  gu-ads-accounts  the client's own linked ad accounts
//   AdsCampaignPort  gu-ads-meta (and one writer per other platform)
//   AdsPreviewPort   gu-ads-preview   creatives, preview mail, revisions
//   AdsRunPort       gu-ads-run       daily spend, pause, figures
//   AdsRepliesPort   gu-ads-replies   comments and messages
//   AdsOrderPort     gu-ads-wire      the order list and its settings
//
// Rules every door keeps: money is whole dirhams; a campaign is built
// and left PAUSED; the only start is `AdsCampaignPort.start`, called by
// the machine after the client signed in and approved the money; no
// door raises a limit; no door asks for a password. Prices are held, so
// no door shows or stores our fee. All doors are plain async functions:
// tests and recorded runs stand in for each one.
import type { MarketingTalk } from "@payroll/engine/marketing";
import type { MarketingAdsForm } from "@payroll/contract";
import type { AdScript } from "@payroll/engine/marketing";
import type { AdsForecast } from "./ads-forecast";
import type { NewUnit } from "@payroll/marketing-queue";

export type AdsPlatform = MarketingAdsForm["platforms"][number]["platform"];
export type AdsMoney = { ok: true } | { ok: false; reason: string };

/** What the machine reads of an order. `form` is the order's record
 * (CAM-03); absent: the order is a named hold, nothing is done. */
export type AdsConfig = { form?: MarketingAdsForm; regulated: boolean;
  /** The client's own silence window in hours, or never. */
  silenceHours: number | "never"; closed?: boolean;
  periodStart: string; periodDays: number };

/** The order list and its settings; implemented by gu-ads-wire over the
 * `ads-form` record and the client's rules (`rulesOf`). */
export interface AdsOrderPort {
  /** The ads orders of a client, open or not. */
  orders(client: string): Promise<string[]>;
  config(client: string, order: string): Promise<AdsConfig>;
}

/** An ad account the client linked. `owned` is true only when it is the
 * client's own (never ours, never another client's). */
export type AdsLinked = { platform: AdsPlatform; accountId: string;
  username: string; owned: boolean;
  /** The Zernio ad account (`/v2/ad-accounts` id) behind the linked
   * account, found at the link step; absent when it is not known (none
   * reached, or several and none chosen on the form). */
  adAccountId?: string };

/** gu-ads-accounts. One connect button per ticked platform, asking for
 * the rights to ads, comments and messages only (4gm: no password). */
export interface AdsAccountsPort {
  /** Every account linked so far for the order's client. */
  linked(client: string, order: string): Promise<AdsLinked[]>;
  /** The page where the client links one platform; one per platform. */
  connectUrl(client: string, order: string, platform: AdsPlatform):
  Promise<string>;
}

/** What the plan holds for one platform; dirhams, whole numbers. */
/** What only the client can put right before a campaign is made. */
export type AdsMend = "words" | "uae" | "currency" | "timezone"
  | "refused" | "unknown" | "ended" | "goal" | "media" | "site" | "long"
  | "account" | "other";
export class StartRefused extends Error {
  constructor(readonly mend: AdsMend, why: string) { super(why); }
}
/** A start or a pause whose answer never came: the platform may or may
 * not have done it, so the retry carries the same key. */
export class AnswerLost extends Error {}
/** A seat gave no answer at all (hung, empty, overloaded, gone): no try
 * on the work, asked again on the clock for as long as it takes. */
export class AdsSilent extends Error {}
export type AdsPlatformPlan = { platform: AdsPlatform; adAccountId: string;
  /** The plan's first day and the connection's own name for the ad
   * account, given to the writer at the build. */
  startDate?: string; accountRef?: string;
  dailyAed: number; days: number; totalAed: number;
  /** How often this campaign is made again for other bytes: a writer
   * makes a new one, never the old one found again. */
  remake?: number;
  /** The most one click may cost, as the ads specialist set it for
   * this order, and why. Only a platform that bids by the click has
   * one, and it is not built without it. */
  bid?: AdsBid;
  /** A person asked for one more try after an unanswered send: the
   * writer looks first, and may then send again. */
  goOn?: true };
export type AdsBid = { aed: number; why: string };
/** The proposed plan: the client's own monthly budget, split. The sum of
 * the platforms' totals never exceeds `monthlyAed`. */
export type AdsPlan = { id: string; monthlyAed: number; totalAed: number;
  startDate: string; platforms: AdsPlatformPlan[];
  /** Sourced estimate ranges, never promises (`ads-forecast`). */
  forecast?: AdsForecast;
  /** Fewer than all seven emirates were chosen, and a platform can only
   * reach the whole UAE: the client is told before approving money. */
  wholeUae?: boolean };

/** What a seat sees of a creative (LEDGER 4or, 4vc): a still is a file
 * path to its picture; a video is the written description of the film
 * (Gemini Flash, with the figures code measured), never frames. */
export type AdsPicture = { kind: "still"; file: string }
  | { kind: "video"; description: string };
export type AdsSearchWords = { keywords: string[]; headlines: string[];
  descriptions: string[] };
/** One ad the client is shown. `picture` is what the campaign-build
 * seat looks at; a creative without it is refused by the seat. */
export type AdsCreative = { id: string; platform: AdsPlatform;
  text: { en: string; ar: string }; picture?: AdsPicture;
  /** A spoken or shown video creative carries its script; the order
   * refuses one that fails the script check (`scriptReasons`). */
  script?: AdScript;
  /** The client's own picture or film the ad is made with. */
  media?: { kind: "image" | "video"; file: string };
  /** At a build: the sha256 of the media as approved; only those bytes
   * may be sent. */
  print?: string;
  /** A search ad's words: the client sees and approves every one. */
  search?: AdsSearchWords;
  /** A creative that names a shape MUST carry a script of that shape. */
  shape?: string;
  /** The link of the client's own film the ad plays. */
  film?: string;
  /** The client's own file of that film (the reference names its
   * bytes): what is watched and signed. */
  filmFile?: string;
  /** Why the ad is not signed yet: it is not put to the client. */
  waiting?: string };
export type AdsShown = { link: string; creatives: AdsCreative[] };

/** What the client did in the app. The act source (signed-in) fills
 * `signedInAs`; the machine refuses an act of another client. */
export type AdsAct = { id: string; at: string; by: string;
  signedInAs: string } & (
  /** `shown`: the version of the ad the page showed (`adMark`). */
  | { kind: "approve-creative"; creative: string; shown?: string }
  | { kind: "revise"; creative: string; note: string }
  /** The client's own change to the words, already gated at the door. */
  | { kind: "edit"; creative: string; en: string; ar: string;
    search?: AdsSearchWords }
  | { kind: "approve-money"; plan: string; totalAed: number;
    /** What the page showed of the ads (`moneyShown`). */
    shown?: string });
export type AdsRevision = { ok: true; round: number }
  | { ok: false; why: string };

/** gu-ads-preview. Makes the creatives, mails the plan, creatives and
 * budget with a preview link at once, and applies the two-round rule. */
export interface AdsPreviewPort {
  /** Idempotent for a plan id: the mail goes once. `keep` holds the
   * ads already made: they are shown again, never written anew. */
  show(client: string, order: string, plan: AdsPlan,
    keep?: AdsCreative[]): Promise<AdsShown>;
  /** An ad that waited for its film's report: signed now, or still
   * waiting with why. */
  sign?(client: string, order: string, plan: AdsPlan,
    ad: AdsCreative): Promise<AdsCreative>;
  /** The ad written again with the client's change. Absent: no one is
   * joined to write it, and the ad is held for the team. */
  rewrite?(client: string, order: string, old: AdsCreative,
    note: string): Promise<AdsCreative>;
  /** The client's acts on the order so far, oldest first. */
  acts(client: string, order: string): Promise<AdsAct[]>;
  /** One revision asked on a creative (`decideRevision`). `actId` is
   * the client's act: the same act again is the same round. */
  revise(client: string, order: string, creative: string, note: string,
    actId?: string): Promise<AdsRevision>;
}

/** The approval of the money: the client's signed-in act only. */
export type AdsMoneyApproval = { plan: string; totalAed: number;
  by: string; at: string; how: "client-signed-in" };
/** A campaign as built: always paused; the limit it was built under. */
export type AdsBuilt = { platform: AdsPlatform; campaignId: string;
  status: "paused"; dailyAed: number; totalAed: number;
  /** The prints of the media it was built with. */
  print?: string;
  /** The platform was given no total: only the daily run holds it. */
  dailyOnly?: true };
export type AdsDates = { startDate: string; endDate: string };
/** What the platform holds after the edit, or why it did not take it. */
export type AdsRedated = { ok: true; read: AdsDates }
  | { ok: false; why: string };
export type AdsBuildAnswer = { ok: true; built: AdsBuilt }
  /** `retry`: nothing was sent, and the next pass may try again. */
  | { ok: false; why: string; mend?: AdsMend; retry?: boolean };

/** A campaign's own status as the platform says it now. */
export type AdsSeen = "live" | "paused" | "ended" | "unknown";

/** gu-ads-meta, and one writer for each other platform. A platform with
 * no writer is a named hold, never a failure. */
export interface AdsCampaignPort {
  /** `build` itself looks at the platform, by our own key or name, for
   * what an unanswered send made, takes it, and sends nothing again
   * unless it is known not there or `goOn` says so. A writer without it
   * is never called again by itself after an unanswered send. */
  looksFirst?: true;
  /** A person set these days by hand: what the writer keeps of the
   * campaign is brought to them. */
  keepDates?(client: string, order: string, built: AdsBuilt,
    dates: AdsDates): Promise<void>;
  /** Moves a built, paused campaign's first and last day, on the same
   * campaign, and reads them back from the platform. A writer without
   * it leaves a late start to a person. */
  redate?(client: string, order: string, built: AdsBuilt,
    dates: AdsDates): Promise<AdsRedated>;
  /** Builds the platform's campaign (campaign, ad sets, creatives, ads)
   * PAUSED, within the plan's budget and the account's own limit; a plan
   * above either is refused with a reason, nothing is created. */
  build(client: string, order: string, p: AdsPlatformPlan,
    creatives: AdsCreative[]): Promise<AdsBuildAnswer>;
  /** Starts a built campaign. Called only after the approval.
   * `intent` names this one start: a retry of it carries it again. */
  start(client: string, order: string, built: AdsBuilt,
    approval: AdsMoneyApproval, intent?: string): Promise<void>;
}

/** Figures of one platform over a range of Gulf days (inclusive). */
/** `reach` is left out where the platform does not say it. */
export type AdsTotals = { spendAed: number; reach?: number;
  clicks: number; results: number };
export type AdsDay = { spentAed: number; results: number };

/** gu-ads-run. The daily read and the month's figures. */
export interface AdsRunPort {
  /** What a campaign spent on one Gulf day (YYYY-MM-DD). */
  spend(client: string, order: string, platform: AdsPlatform,
    campaignId: string, day: string): Promise<AdsDay>;
  pause(client: string, order: string, platform: AdsPlatform,
    campaignId: string, intent?: string): Promise<void>;
  /** Read from the platform now; `unknown` where it cannot be. */
  status?(client: string, order: string, platform: AdsPlatform,
    campaignId: string): Promise<AdsSeen>;
  /** Figures for a range; the machine reads the 30 days before we
   * started (the baseline), the month's report reads the month. */
  totals(client: string, order: string, platform: AdsPlatform,
    from: string, to: string): Promise<AdsTotals>;
  /** One Gulf day's clicks and impressions of a campaign, for the cost
   * rule. Absent: that rule has no figures and does not run. */
  insights?(client: string, order: string, platform: AdsPlatform,
    campaignId: string, day: string): Promise<{ clicks: number;
      impressions: number; plays3?: number; plays15?: number }>;
}

/** A comment or a direct message on the client's ads or pages. */
export type AdsInbound = { id: string; platform: AdsPlatform;
  kind: "comment" | "message"; from: string; text: string; at: string };
export type AdsSent = { ok: true } | { ok: false;
  why: "no-reply-door" | "window-closed" | "refused" };

/** gu-ads-replies. The reply model is a recorded stand-in (4sm). */
export interface AdsRepliesPort {
  inbox(client: string, order: string, platform: AdsPlatform,
    since: string): Promise<AdsInbound[]>;
  send(client: string, order: string, to: AdsInbound, text: string):
  Promise<AdsSent>;
  draft(client: string, order: string, from: AdsInbound):
  Promise<{ text: string; hold?: string }>;
}

/** Every door of the order. `writers` is a partial map: the platforms
 * attach as their writers land. `maySpend` is the run budget's own
 * gate (`spendGates(...).unit`), asked before a start. */
export interface AdsPorts {
  /** The sha256 of a creative's media file as it is now; undefined where
   * it cannot be read. Absent: media cannot be told, so none goes. */
  mediaPrint?(client: string, file: string): Promise<string | undefined>;
  order: AdsOrderPort; accounts: AdsAccountsPort; preview: AdsPreviewPort;
  writers: Partial<Record<AdsPlatform, AdsCampaignPort>>;
  run: AdsRunPort; replies: AdsRepliesPort;
  maySpend(client: string, order: string, step: string): Promise<AdsMoney>;
  /** The ads specialist's click cap for one line of a plan. */
<<<<<<< HEAD
  bid?(client: string, order: string, line: AdsPlatformPlan,
    note?: string):
  Promise<AdsBid>;
  /** The one door over held talks: raises the order's alarm, and hands
   * the talk back opened anew once that alarm is answered. */
  capDoor?: {
    held(client: string, talk: MarketingTalk, figures: string,
      at: string, order: string): Promise<boolean>;
    released(client: string, talk: MarketingTalk): Promise<MarketingTalk>;
  };
  /** A seat's answer on a click cap: the lead's, the specialist's or
   * the manager's. `yes` is absent where it said neither. */
  capSeat?(client: string, order: string, ask: CapAsk):
    Promise<{ yes?: boolean; words: string }>;
||||||| merged common ancestors
  bid?(client: string, order: string, line: AdsPlatformPlan):
  Promise<AdsBid>;
=======
  /** With `failed`, what went wrong before, the performance lead is
   * asked in the specialist's place. */
  bid?(client: string, order: string, line: AdsPlatformPlan,
    failed?: string[]): Promise<AdsBid>;
>>>>>>> origin/claude/w-fourth-join
  /** Optional: a queue door, for units that enqueue work. */
  enqueue?(u: NewUnit): Promise<void>;
}

/** One asking about a click cap; `flag` is the word the answer takes. */
export type CapAsk = { role: string; question: string; material: string;
  flag: "confirmed" | "stands" | "takeBack" };
