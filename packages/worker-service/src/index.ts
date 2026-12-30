export { createService, type Service,
  type ServiceOptions, type TickReport } from "./service";
export { pilotHost } from "./pilot-host";
export { fileRecords, memoryRecords, profileStore, type ServiceRecords }
  from "./records";
export {
  CLIENT_RULES_DEFAULT, SERVICE_DEFAULTS, serviceSettings,
  type ClientRules, type ServiceSettings,
} from "./settings";
export type {
  JobPorts, JobResult, ServiceHost, ServicePorts, WalkRequest,
  WebsiteOrderPorts,
  FilmCheck,
} from "./types";
export { JOBS, dueSlot, type JobRow } from "./jobs-table";
export { heartbeatLost, type Heartbeat } from "./status";
export type { JobState } from "./jobs";
export { unjoinedJobs } from "./unjoined";
export { JOB_NEEDS, missingPorts } from "./job-needs";
export { tryOrderLock, withOrderLock } from "./order-lock";
export { figuresJobs } from "./figures-jobs";
export {
  decideLesson, exportMonthly, lessonsNote, resultLessonsStep,
} from "./result-lessons-job";
export { answerAlarm, escalateAlarms, raiseAlarm } from "./figures-alarm";
export { writeLearningNote, hourToPost } from "./figures-learn";
export type { FigureDeps } from "./figures-deps";
export { gulfDay, spendGates, type SpendAnswer, type UnitGate,
  type WalkGate } from "./spend-gate";
export { runJobs, type JobEnv, type JobRan } from "./jobs";
export {
  SEARCH_STEPS, clientStep as searchClientStep, newOrder as newSearchOrder,
  nextStep as nextSearchStep, tick as tickSearchOrder,
  type Reply as SearchReply,
  type Rules as SearchRules, type SearchOrder, type SearchPorts,
} from "./search-order";
export type { SocialOrderPorts, SocialRecord } from "./social-order-types";
export {
  ANSWER_CHECKS_PER_MONTH, answerCap, figuresOf, noFacts,
  type AnswerFacts, type ConsoleFacts, type ReportFacts, type SearchPlan,
} from "./search-report";
export {
  changeSetOf, packFiles as searchPackFiles, setProblems as searchSetProblems,
  type ChangeSet,
} from "./search-set";
export { logoEventsOver, recordLogoPayment } from "./logo-events";
export { socialOrderJobs } from "./social-order";
export * from "./client-comments";
export { closeSocialOrder, isSocialClosed } from "./social-order-close";
export {
  confirmSocialBrief, markSocialPaid, openSocialOrder, recordSocialAct,
  recordsPorts, socialOrderOpen, socialOrdersOf, socialPieces, socialPieceView,
  type FactsRecord, type SocialSeams,
} from "./social-order-store";
export type {
  ClientAct, PieceState, SocialFacts, SocialPiece,
} from "./social-order-types";
export {
  offerFirstDay, setFirstDay, type Chosen, type Offer,
} from "./social-first-day";
export {
  setSplit, splitFault, VIDEOS, type Split,
} from "./social-split";
export {
  BEFORE_PAYMENT, earliestFirstDay, firstDayFault, floorOf, GULF, mixOf,
  timeLabel, type Mix,
} from "./social-calendar";
export {
  bestHoursOf, insightsFromSchedule, insightsJobs, INSIGHTS,
  type InsightsPorts,
} from "./social-insights";
export { FIRST_DAY } from "./social-first-day";
export {
  addWorkingDays, isWorkingDay, nextWorkingDay, workingDaysBetween,
} from "./social-work-days";
export { scriptWindow, SCRIPT_DAYS } from "./social-script";
export { SPLIT, splitOf, withSplit } from "./social-split";
export { progressOf, type Making, type Progress } from "./social-window";
export { supportHook, type SupportHookOptions } from "./support-hook";
export { claudeWatchAfter, watchAfterHook } from "./watch-after-hook";
export { claudeSeatDrafter } from "./support-draft";
export {
  recordClientAct as recordSearchAct,
  recordClientStep as recordSearchStep, searchJobs, startSearchOrder,
} from "./search-jobs";
export { queuedMessages } from "./client-messages";
export { deliveryZip, searchPreviewLink } from "./search-client";
export { keepSearchZip } from "./search-adapters";
export { keepZip, readZip } from "./zip-store";
export { keptFolder } from "./kept-folder";
export { refused, unanswered } from "./search-quiet";
export { arabicAloneReady } from "./search-set";
export { runWeekly, startWeekly, weekRange, weeklyNote, weeksDue, WEEKS }
  from "./search-weekly";
export type { WeekFacts, WeeklyPorts, WeeklyState } from "./search-weekly";
export {
  approveTarget as approvePlacement, dispatchable as placementsToSend,
  placementFiles, placementsOf, readPages as readPlacementPages,
} from "./search-placements";
export type { PageRead, PlacementList } from "./search-placements";
export type { SearchJobPorts } from "./search-jobs";
export type { FixDoors, FixState, FixTools } from "./search-fix-step";
export {
  folderStore, gateApprover, searchJobPorts, searchRules, siteAuditPort,
} from "./search-adapters";
export {
  logoOrderPorts, logoJobs, type LogoEvents, type LogoMakers,
} from "./logo-ports";
export { logoOrderWatch } from "./logo-watch";
// every step only the client can take, for the scan of the closing line
export { CLIENT_STEPS } from "./order-steps";
export { CLIENT_STEPS as LOGO_CLIENT_STEPS } from "./logo-order";
export {
  logoEvents, logoFileOf, markLogoPaid, openLogoOrder, type LogoFile,
  type LogoIntake,
} from "./logo-store";
export { standInMakers, workOf as logoWorkOf, STAND_IN, REAL_KIT_FOLDERS,
  type RealKit } from "./logo-standin";
export { logoAct, LOGO_PIECES, type ActAnswer, type LogoAct }
  from "./logo-acts";
export { stampFiles, type Licence } from "./logo-stamp";
export {
  approveCampaign, ORDERS as SCHEDULE_ORDERS, schedulePorts,
  type ScheduleDoors, type ScheduleOrderRecord, type ScheduleSettings,
} from "./schedule-ports";
export { postHandler as schedulePostHandler } from "./schedule-post-handler";
export type { SchedulePorts } from "./schedule-order";
export { scheduleOrderJobs } from "./schedule-order";
export { openScheduling } from "./schedule-machine";
export {
  adsOrderJobs, openAdsOrder,
} from "./ads-order";
export { relinked, unlinking } from "./ads-switch";
export { adsRunJobs, RUN as ADS_RUN, type RunState as AdsRunState }
  from "./ads-run";
export { adsReportJobs, REPORT as ADS_REPORT, type MonthReport as
  AdsMonthReport } from "./ads-report";
export { adsCloseJobs, pauseClosed, CLOSED as ADS_CLOSED }
  from "./ads-close";
export { ADS_JOBS } from "./ads-jobs";
export { adsFiguresJobs, FIGURES as ADS_FIGURES, figuresWords }
  from "./ads-figures";
export { adsListenJobs, type ListenDeps } from "./ads-listen";
export { adsCommerceJobs, type CommerceDeps } from "./ads-commerce";
export {
  adsCrisisJobs, CRISIS as ADS_CRISIS, guardReplies, guardSpend,
  type CrisisState,
  type CrisisDeps, type CrisisLift,
} from "./ads-crisis";
export { CAUSE_DAYS, liveCauses, type CrisisCause }
  from "./ads-crisis-cause";
export {
  adviceFor, preflightMaker, type PanelRead, type PreflightAdvice,
} from "./ads-preflight";
export {
  ACTS as ADS_ACTS, adsPreviewLink, adsActsOf, adsPreviewOver, recordAdsAct,
  SHOWN as ADS_SHOWN, standInCreatives, type CreativeMaker,
} from "./ads-preview";
export {
  adsReplies, recordedReplyModel, runReplies, type ReplyDoor,
  type ReplyModel, type RepliesRun,
} from "./ads-replies";
export type { ApprovedFact, ReplyFacts } from "./ads-reply-rules";
export { REPLY_DOORS } from "./ads-reply-rules";
export { PLATFORM_KEYS } from "./platform-names";
export {
  marketingUseMailReader, plainProblems, checkClientMessage, queueClientMessage,
  type MarketingMailReader,
} from "./client-messages";

export { HAVE_FORM, receiptOf, runTalk, unconfirmed,
  type TalkReceipt, type TalkSeats } from "./talk-run";
export { rulesOf } from "./silence";
export {
  adsOrderWatch, COLL as ADS_ORDER_STATE, makePlan as makeAdsPlan,
  ORDERS as ADS_ORDERS, type AdsOrderRecord, type AdsState, MAX_TRIES,
} from "./ads-core";
export type * from "./ads-ports";
export { applyLook, isLook, lookOnPng, lookPort } from "./social-look";
export type { PicturePipe } from "./social-look";
export {
  DEFAULT_PER_HOUR, openMonths, queueLoad, type OpenMonth,
} from "./social-load";
export type { Cap } from "./social-first-day";
export type { Capacity } from "./social-window";
export { adsClientWrote, adsWroteSubject } from "./ads-client-wrote";
export { MONTH_MAX_RUNS, maxRunsFor, expectedRuns, worstRuns, PACKAGE_2_PIECES }
  from "./month-runs";
export { cleanDisk, diskCleanJob, planClean, CLEAN_DEFAULTS }
  from "./disk-clean";
export type { DiskPorts, WorkFile } from "./disk-clean";
export {
  correlationOf, currentCorrelation, errorLine, idFrom, logError,
  newCorrelationId, withCorrelation, type LogLine,
} from "./error-log";
export { orderClockOf, type OrderClock } from "./order-clock";
export type { LogoEvent } from "./logo-order";
export { logoState, mayAsk, openFact, pickState } from "./logo-order";
export type { AdsStep } from "./ads-core";
export {
  storeApprovedPosts, type ApprovedPost,
} from "./approved-posts";
// A start refused for a reason the client is told (the writers).
export { AdsSilent, AnswerLost, StartRefused } from "./ads-ports";
export { adActRefusal } from "./ads-act-gate";
export { adChanging, adMark, adShown, approvedStill, moneyShown,
  type MediaRead }
  from "./ads-mark";
export type { AdsMend } from "./ads-ports";
export type { AdsSearchWords, AdsSeen } from "./ads-ports";
export { adWordsWhy } from "./ads-words-gate";
export type { AdWords, ClaimProof } from "./ads-words-gate";
export { GATE } from "./ads-preflight";
<<<<<<< HEAD
export { fileMatter, clearMatter, spendMark, stoppedMatter, FREES,
  TEAM_MATTERS, type Matter }
||||||| merged common ancestors
export { fileMatter, clearMatter, TEAM_MATTERS, type Matter }
=======
export {
  adSignKey, ADS_SIGNED, signAsWritten, type AdsSigner,
  type AdsFilm, type AdsReport,
} from "./ads-signature";
export { fileMatter, clearMatter, TEAM_MATTERS, type Matter }
>>>>>>> origin/claude/w-fourth-join
  from "./team-matter";
export { BASELINE_DAYS, crisisBaseline, recordedNegative }
  from "./ads-crisis-signals";
export type { AdsFilled, AdsTakeBack } from "./ads-talk";
export { jobNorm, orderJobNames } from "./job-names";
export { answersOf } from "./order-held";
export * from "./queue-kinds";
export { delayed, delayMatter, delayPassed } from "./delay-lines";
