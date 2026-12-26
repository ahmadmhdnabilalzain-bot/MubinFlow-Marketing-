// Where a chat files its talks: the one source. The reply's book asks
// `chatFolder`, and the clock that runs held chats asks `clientFolders`,
// built from the same function, so a new place cannot be missed.
import path from 'node:path';
import { jobDir } from './usage.mjs';

// a client id as the contract has it (MarketingClientId)
const CLIENT_ID = /^[a-z0-9][a-z0-9-]{1,62}$/;

/** The job name of a client's intake chat, before and beside any order:
 * the id as it is, so no two clients share a folder. A name is refused. */
export function intakeJob(client) {
  if (typeof client !== 'string' || !CLIENT_ID.test(client)) {
    throw new Error(`chat folder: not a client id: ${String(client)}`);
  }
  return `INT-intake-${client}`;
}

/** The folder of the chat of `ctx`: its own `dir`, else its job's under
 * the jobs root, else its client's (no job yet). Null where none. */
export function chatFolder(ctx) {
  if (ctx.dir) return ctx.dir;
  if (!ctx.root) return null;
  if (ctx.job) return jobDir(ctx.root, ctx.job);
  return ctx.client ? path.join(ctx.root, 'clients', ctx.client) : null;
}

/** The folders of a client's chats that belong to no order: by the id,
 * and by the client's number where the jobs' folders know them by it. */
export const clientFolders = (root, client, number) => [
  chatFolder({ root, client }),
  chatFolder({ root, job: intakeJob(client) }),
  number && chatFolder({ root, client: number })].filter(Boolean);
