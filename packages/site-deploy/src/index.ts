// Host access and site deploy: the client pays for host and domain and
// gives us access through the secure form (purpose `site-host`); the
// agent sets the site up on staging, goes live only with the client
// owner's release, and hands back with the revoke advice. See README.
export type { Answer, Next, Refusal } from "./answer";
export { OWN_SITE_ORDER, type OwnSite } from "./own-site";
export type {
  Backup, Deployed, HostAdapter, Probe, Restore, SiteFile, Target,
} from "./adapter";
export { HostError } from "./adapter";
export { HOSTS, HOST_PURPOSE, HOST_TYPES, isHostType, LAUNCH_HOSTS }
  from "./hosts";
export type { LaunchHost } from "./hosts";
export type { HostFacts, HostType } from "./hosts";
export { buildAccessRequest } from "./request";
export type { AccessRequest } from "./request";
export { answerArgs, publicHost } from "./form";
export type { FormAnswer } from "./form";
export { scrub, withHost } from "./credential";
export type { DeployOptions, HostRef } from "./credential";
export { backUp, hashFiles, isFresh } from "./backup";
export type { BackupRecord, BackupStore } from "./backup";
export {
  checkStaging, testModesOk,
} from "./staging";
export {
  applyPlan, isMail, mailDiff, planChanges, planPartHash,
  snapshot,
} from "./dns";
export type { Change, DnsProvider, DnsRecord, Plan, Snapshot } from "./dns";
export { cloudflareDns } from "./cloudflare-dns";
export { NEVER_TOUCHED, registrarSteps } from "./registrar";
export { checkRelease, fingerprintOf, hashOf, inboxPrint }
  from "./release";
export type { ReleaseRecord } from "./release";
export {
  freeChecks, goLive, PRE_LAUNCH, preLaunchGate, smokeTest,
} from "./golive";
export {
  atRisk, confirmHostBackup, hostBackupGate, hostBackups, hostKey,
} from "./host-backup";
export type { BackupAsk, BackupConfirm } from "./host-backup";
export {
  buildHandover, checkRemoval, deleteDue, forgetAccess,
} from "./handover";
export { fetchHttp, withTimeout } from "./http";
export type { Http, HttpRequest, HttpResponse } from "./http";
export {
  connectPath, DNS_HOLDERS, HOST_ANSWERS,
} from "./connect";
export type {
  Ask, ConnectPath, DnsHolder, DnsPath, HostAnswer, HostingAnswer,
} from "./connect";
export { godaddyDns } from "./godaddy-dns";
export { withDns } from "./dns-access";
export type { DnsAccess } from "./dns-access";
export { recordProblems, systemResolver } from "./resolve-check";
export type { Expected, Resolver } from "./resolve-check";
export { liveCheck } from "./live-check";
export {
  publishBuild, readBuild, readBuildFiles, readBuildFilesOf, readBuildOf,
  writeBuild, type BuildFolder,
} from "./build-folder";
export { marketingCheckLiveAndFile, type FileLiveInput } from "./live-file";
export {
  liveNotice, liveRetryIn, LIVE_RETRY_MS, runAutoLiveCheck,
} from "./live-auto";
export type { AutoLiveDeps, LiveNotice } from "./live-auto";
export type { BuiltPage, LiveInput, LiveResult } from "./live-check";
export { checkLaunchAccess, LAUNCH_RIGHTS } from "./launch/access";
export { checkHostAccess, hostFacts } from "./launch/host-check";
export { goLiveElsewhere, type ElsewhereInput } from "./launch/elsewhere";
export { placeOf, rollbackElsewhere, settleElsewhere,
  type BackInput }
  from "./launch/over";
export type { KeptBackups } from "./backup";
export type { AccessCheck, LaunchRight } from "./launch/access";
export { runScheduler } from "./scheduler";
export { provisionForm, type FormFacts } from "./form-provision";
export { deployForm, planForm, type FormDeploy } from "./form-deploy";
export { formActions, formServerFaults, FORM_SERVER }
  from "./form-server";
export type {
  LiveState, SchedulerDeps, SchedulerRecords, SchedulerReport,
} from "./scheduler";
export {
  CLOSE_AFTER_MS, ISSUE_AFTER_MS, REMIND_EVERY_MS, SENIOR_SEAT,
  runOrderRules,
  type OrderFacts, type OrderRuleState, type OrderWatch,
} from "./scheduler-orders";
export { storeOrderWatch, type StepSaid } from "./scheduler-orders-store";
export { owesFile, owesMissing } from "./scheduler-words";
export { combineWatches, keptOrderWatch, type KeptOrder } from
  "./scheduler-orders-multi";
export { flowOrderWatch, type FlowOrders } from "./scheduler-flow";
export { localFormIds, receiverAction, receiverFiles }
  from "./receiver-build";
export type { Receiver } from "./receiver-build";
export { readPost, split } from "./site-post";
export { serverTimes } from "./adapters/cloudflare-form";
