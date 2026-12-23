// What a launch keeps on the order, and the form Worker's upload that
// staging and live share.
import { HostError } from "../adapter";
import { refuse, type Refusal } from "../answer";
import { deployForm, type FormDeploy } from "../form-deploy";
import type { Http } from "../http";
import { account, ensureDatabase, ensureKeys } from "./account";
import type { Names } from "./names";
import type { SiteFile } from "../adapter";

export type Staged = { fingerprint: string; stamp: string; url: string;
  at: string };
export type Released = Staged & { deployId: string;
  /** The secret our own calls to that version's form Worker carry. */
  mark?: string | undefined;
  workerVersion?: string | undefined;
  /** Where that version's form answers. */
  action?: string | undefined };
/** A kept copy, and the only place it may be put back. */
export type Kept = { key: string; place: string;
  deployId?: string | undefined };
export type LaunchState = {
  staging?: Staged;
  /** The form Worker already put up for a build not yet switched. */
  prepared?: { fingerprint: string; mark: string;
    before?: string | undefined };
  live?: Released; previous?: Released;
  /** The client's domain as the launch last read it at their host:
   * `seenAt` once the host sees their record. */
  domain?: { host: string; target: string; checkedAt: string;
    seenAt?: string | undefined };
  /** The attempt under way. `pending`: it has written, or may have,
   * and has not ended well, so it is restored before anything. */
  restore?: Kept & { pending: boolean;
    /** It takes the live publish back, as someone asked. */
    undo?: boolean };
  /** A copy stored for a build nothing was written of yet. */
  draft?: { key: string; fingerprint: string };
  /** What undoes the publish that is live, and the one before it. Only
   * a publish that goes live moves these. */
  back?: Kept; backBefore?: Kept;
  /** Publishes that have written, for confirmations given for one. */
  tries?: number;
  /** The build taken down by hand: it is not put up again. */
  rolledBack?: string;
  /** Switches of one build that were put back, and when the last. */
  failed?: { fingerprint: string; n: number; at: number;
    /** Not put up again until it is built anew. */
    held?: boolean };
};

export type Site = { job: string; client: string; files: SiteFile[];
  /** The text of `<build>.server.json`; null: no form. */
  config: string | null };
export type Tools = { bundle(config: string): Promise<string>;
  random(): string; now(): number };

type Worker = { http: Http; accountId: string; names: Names; code: string;
  config: string; stage: "live" | "preview"; inbox: string;
  mailFrom: string; extra?: FormDeploy["extra"] };

/** Database, key store, script with bindings, tables, hourly job. */
export async function putForm(w: Worker): Promise<void> {
  const a = account(w.http, w.accountId);
  const facts = { accountId: w.accountId, script: w.names.script,
    databaseId: await ensureDatabase(a, w.names.database),
    keysId: await ensureKeys(a, w.names.keys), inbox: w.inbox,
    mailFrom: w.mailFrom, stage: w.stage };
  const put = await deployForm(w.http, "", { config: w.config,
    code: w.code, facts, ...(w.extra ? { extra: w.extra } : {}) });
  if (!put.ok) throw new HostError("refused-by-host", put.message);
}

export const stop = (code: string, message: string,
  next: Refusal["next"] = "retry") => refuse(code, message, next);
