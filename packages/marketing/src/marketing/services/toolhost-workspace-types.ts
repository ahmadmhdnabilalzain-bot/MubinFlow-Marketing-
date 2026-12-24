// What the tool host needs of the workspace, as a port: the package
// `site-workspace` fits it, and this package knows nothing of files,
// builds or containers.
import type { MarketingWorkspaceInput } from "@payroll/contract";

/** What one act answered: its data, or why not. `n` is the number of
 * the call in its task (0 if it was never counted). */
export type MarketingWorkspaceReply =
  | { ok: true; n: number; data: Record<string, unknown> }
  | { ok: false; n: number; code: string; message: string };

type Maybe<T> = T | Promise<T>;

/** The workspaces of the tasks, and their previews. */
export type MarketingWorkspaceHost = {
  act(ctx: { client: string; task: string },
    call: MarketingWorkspaceInput): Promise<MarketingWorkspaceReply>;
  /** Copies bytes of a client file to `path` in the task's workspace,
   * counted as an import; the host has judged the file's type and
   * size, the workspace confines the path. */
  putBytes(ctx: { client: string; task: string }, path: string,
    bytes: Uint8Array): Promise<MarketingWorkspaceReply>;
  /** The text files of the task's last build, for the page checks. */
  builtFiles(ctx: { client: string; task: string }):
    Maybe<{ path: string; content: string; unread?: true }[]>;
  /** Makes the files of a scroll sequence in the folder `path` from one
   * frame set, counted as one import; `held` answers whether the file
   * the set names as its source is the client's. */
  putFrames(ctx: { client: string; task: string }, path: string,
    bytes: Uint8Array, held: (source: string) => Promise<boolean>):
  Promise<MarketingWorkspaceReply>;
  /** Where the tools open the preview `id` of this client and task;
   * null if it is not theirs (or is none). */
  resolvePreview(client: string, task: string, id: string):
    Maybe<{ baseUrl: string } | null>;
  /** Whether an address lies in a preview of this client and task. */
  ownsUrl(client: string, task: string, url: string): Maybe<boolean>;
};
