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
  /** What was live before that, on a host that is not Cloudflare. */
  earlier?: Released | undefined;
  /** The secret our own calls to that version's form Worker carry. */
  mark?: string | undefined;
  workerVersion?: string | undefined;
  /** Where that version's form answers. */
  action?: string | undefined };
export type LaunchState = {
  staging?: Staged;
  /** The form Worker already put up for a build not yet switched. */
  prepared?: { fingerprint: string; mark: string;
    before?: string | undefined };
  live?: Released; previous?: Released;
  /** A build being switched in on a host that is not Cloudflare. */
  asked?: Staged;
  /** The client's domain as the launch last read it at their host:
   * `seenAt` once the host sees their record. */
  domain?: { host: string; target: string; checkedAt: string;
    seenAt?: string | undefined };
  /** The host and folder or site the two records below are of. */
  place?: string;
  /** A host of files: our folders and the one block (../switch). */
  switch?: import("../switch/engine").SwitchState;
  /** Pages: the release being made live, and what was live before. */
  pages?: { mark: string; before: string;
    /** Runs that could not settle it. */
    tries?: number };
  /** A host of releases. */
  release?: import("../switch/releases").ReleaseState;
  /** Their site as it stood before the first launch. */
  copy?: { taken: boolean; limits: string[] };
  /** The build taken down by hand: it is not put up again. */
  rolledBack?: string;
  /** Switches of one build that were put back, and when the last. */
  failed?: { fingerprint: string; n: number; at: number;
    /** Why it waits for a person, where it is more than the count:
     * kept, for every build, until one of the team clears it. */
    code?: string; why?: string };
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
