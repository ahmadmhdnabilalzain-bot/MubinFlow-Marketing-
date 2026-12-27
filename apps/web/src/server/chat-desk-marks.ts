// What the desk asks of the tools' own files about a chat. They read the
// repository's rules from disk, so Node loads this file as it is (see
// `loadServer`); it is never bundled.
import { untilFree } from "../../../../tools/lib/file-lock.mjs";
import { chatFolder, clientFolders }
  from "../../../../tools/lib/chat-folder.mjs";
import { markSent } from "../../../../tools/lib/chat-settle.mjs";
import { loopConfig, reviewHeld }
  from "../../../../tools/lib/gen-loop-config.mjs";

/** Marks the replies to these messages as sent, in the folders this
 * chat files in: the job's for an order chat, else the client's. */
export async function markStored(client: string, job: string | undefined,
  ids: string[]) {
  const root = process.env["MF_JOBS_ROOT"];
  if (!root) return;
  const dirs = job === undefined ? clientFolders(root, client)
    : [chatFolder({ root, job })];
  for (const dir of dirs) if (dir) await untilFree(() => markSent(dir, ids));
}

/** Whether the owner's hold on the review stands. */
export const onHold = () => reviewHeld(loopConfig());
