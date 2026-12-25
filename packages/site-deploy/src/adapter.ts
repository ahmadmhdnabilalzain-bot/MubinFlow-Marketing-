// What every host adapter does, and the one error it throws. An
// adapter is built for one call with the opened secret, which it never
// returns; `withHost` (credential.ts) turns a throw into a refusal.
import type { HostType } from "./hosts";

export type SiteFile = { path: string; bytes: Uint8Array };

export type Probe = {
  state: "ok" | "limited" | "failed";
  platform: string; missing: string[]; broad: boolean;
  /** In words the client can act on. */
  why?: string;
};
export type Backup = {
  /** Files exported, by path. */
  files: SiteFile[]; notes: string[];
  /** What this grant cannot reach, told to the client. */
  limits: string[];
  /** Paths on the host that this route cannot copy faithfully; a
   * rollback leaves them as they are. */
  uncopied?: string[];
  /** The release read as live, where the way back goes elsewhere. */
  seenRef?: string;
  /** The mark the live release carries, where the host tells it. */
  liveMark?: string;
  /** Carried by each release this publish makes, where the host keeps
   * releases, so that one whose id we never heard is still ours. */
  mark?: string;
  /** Size and date at the host of each uncopied file, where it says. */
  stamps?: Record<string, string>;
  /** The version or deployment live at the time. */
  liveRef?: string;
  /** Each page's state then, where the host has one (draft, publish). */
  statuses?: Record<string, string>;
};
export type Target = "staging" | "live";
export type Deployed = {
  id: string; url: string; target: Target;
  /** The paths this deploy sent. */
  created: string[];
  /** Where the host takes single files or pages: what each write did,
   * under the id it was made with. A rollback works from this alone,
   * never from names. */
  made?: Made[];
};
/** `was`: null if this publish made it; "kept" if something was there
 * that could not be copied; else what was there. */
export type Made = { path: string; id: string;
  was: null | "kept" | { bytes: Uint8Array; status?: string } };
export type Restore = { deployed: Deployed; backup: Backup };

export interface HostAdapter {
  readonly type: HostType;
  /** A host we reach as files: the web root and what can be done in
   * it. A site there goes live by the switch (./switch). */
  files?: { root: string; ops: import("./fileHost").FileOps };
  /** Read-only: authenticate, list one level, read the platform. */
  probe(): Promise<Probe>;
  /** With `paths`: only what a deploy of those would write over. */
  backup(paths?: string[]): Promise<Backup>;
  /** Whether this site or project is the one serving `domain`. */
  servesDomain?(domain: string): Promise<boolean>;
  /** `created`: told the host's id as soon as there is one. */
  deploy(files: SiteFile[], target: Target,
    created?: (id: string) => void, mark?: string,
    /** The release live when this was planned: none other is replaced. */
    planned?: string): Promise<Deployed>;
  /** A host that keeps releases: one is uploaded where no visitor sees
   * it, and made live by one call. */
  releases?: {
    upload(files: SiteFile[], mark: string):
      Promise<{ id: string; url: string }>;
    ready(id: string): Promise<"ready" | "waiting" | "failed">;
    /** The release serving production, "" for none; throws when the
     * host does not say. */
    current(): Promise<string>;
    /** Makes it live; the id that is then serving. */
    goLive(id: string, mark: string): Promise<string>;
    marked(id: string, mark: string): Promise<boolean>;
    /** The upload's files by the host's own list, with their SHA-1. */
    files?(id: string): Promise<{ path: string; sha1: string }[]>;
    /** Releases of someone else that were live and are newer than our
     * upload, `since`, while ours, `id`, was on its way; newest first.
     * `until`: when ours began to serve, as read at the time. */
    newer?(id: string, mark: string, since?: string, until?: number):
      Promise<string[]>;
    servedAt?(id: string): Promise<number | undefined>;
    /** Why a new release would not reach the domain; null: it would. */
    unfit?(): Promise<{ code: "domains-not-assigned" | "locked";
      why: string } | null>;
    promote(id: string): Promise<void>;
    /** Watches for a release of theirs going live while `to` is called. */
    watch: import("./adapters/releases").Releases["watch"];
    locked?: import("./adapters/releases").Releases["locked"];
  };
  rollback(r: Restore): Promise<void>;
}

export type HostCode =
  | "token-rejected" | "scope-too-narrow" | "not-found" | "rate-limited"
  | "host-error" | "bad-answer" | "refused-by-host" | "rolled-back"
  | "not-restored" | "no-earlier-version" | "host-too-old" | "theirs-live"
  | "locked" | "too-far-back";

/** Says what failed in words that carry no secret. */
export class HostError extends Error {
  constructor(readonly code: HostCode, message: string,
    /** The files or releases it is about. */
    readonly files?: string[]) { super(message); }
}

/** A deploy that stopped after writing: what it wrote, to put back. */
export class PartialDeploy extends HostError {
  constructor(code: HostCode, message: string, readonly deployed: Deployed) {
    super(code, message);
  }
}

export function codeOfStatus(s: number): HostCode {
  if (s === 401) return "token-rejected";
  if (s === 403) return "scope-too-narrow";
  if (s === 404) return "not-found";
  if (s === 429) return "rate-limited";
  return s >= 500 ? "host-error" : "refused-by-host";
}

export const WHY: Record<HostCode, string> = {
  "token-rejected": "the host did not accept the token: it has expired or "
    + "was copied wrongly",
  "scope-too-narrow": "the token lacks a permission this step needs",
  "not-found": "the host does not know that project, site or folder",
  "rate-limited": "the host asked us to slow down",
  "host-error": "the host had a fault on its side",
  "bad-answer": "the host answered in a shape we do not know",
  "refused-by-host": "the host refused the request",
  "rolled-back": "the live check failed and the site was put back",
  "not-restored": "the old site was NOT restored",
  "no-earlier-version": "the live check failed, and there was no earlier "
    + "version to go back to",
  "host-too-old": "the host's software is too old to publish to safely",
  "theirs-live": "a release of yours is live and was left so",
  "locked": "publishing is locked at your host",
  "too-far-back": "your plan cannot go back that far",
};
