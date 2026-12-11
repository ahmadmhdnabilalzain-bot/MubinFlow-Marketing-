// Host access and site deploy: the client pays for host and domain and
// gives us access through the secure form (purpose `site-host`); the
// agent sets the site up on staging, goes live only with the client
// owner's release, and hands back with the revoke advice. See README.
export type { Answer, Next, Refusal } from "./answer";
export type {
  Backup, Deployed, HostAdapter, Probe, Restore, SiteFile, Target,
} from "./adapter";
export { HostError } from "./adapter";
export { HOSTS, HOST_PURPOSE, HOST_TYPES, isHostType } from "./hosts";
export type { HostFacts, HostType } from "./hosts";
export { buildAccessRequest } from "./request";
export type { AccessRequest } from "./request";
export { answerArgs } from "./form";
export type { FormAnswer } from "./form";
export { scrub, withHost } from "./credential";
export type { DeployOptions, HostRef } from "./credential";
export { backUp, hashFiles, isFresh } from "./backup";
export type { BackupRecord, BackupStore } from "./backup";
export {
  checkStaging, protectedStagingFiles, testModesOk,
} from "./staging";
export {
  applyPlan, isMail, mailDiff, planChanges, planPartHash, restoreZone,
  snapshot,
} from "./dns";
export type { Change, DnsProvider, DnsRecord, Plan, Snapshot } from "./dns";
export { cloudflareDns } from "./cloudflare-dns";
export { NEVER_TOUCHED, registrarSteps } from "./registrar";
export { checkRelease, hashOf } from "./release";
export type { ReleaseRecord } from "./release";
export {
  freeChecks, goLive, PRE_LAUNCH, preLaunchGate, smokeTest,
} from "./golive";
export {
  buildHandover, checkRemoval, deleteDue, forgetAccess,
} from "./handover";
export { fetchHttp, withTimeout } from "./http";
export type { Http, HttpRequest, HttpResponse } from "./http";
