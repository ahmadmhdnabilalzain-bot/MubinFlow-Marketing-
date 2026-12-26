// Where a chat files its talks: the one source. The reply's book asks
// `chatFolder`, and the clock that runs held chats asks `clientFolders`,
// built from the same function, so a new place cannot be missed.
import path from 'node:path';
import { intakeJob } from './chat-intake-job.mjs';
import { jobDir } from './usage.mjs';

export { intakeJob };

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
