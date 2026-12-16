// Where the watermarked previews are kept: one folder per client and job,
// `preview.jpg` inside. The clean original is in the job's own folder and
// is not read here.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { isJob } from "../lib/preview-link";

export type PreviewEnv = Record<string, string | undefined>;

export const previewFolder = (env: PreviewEnv = process.env) =>
  env.MARKETING_PREVIEW_FOLDER ?? null;
export const previewKey = (env: PreviewEnv = process.env) =>
  env.MARKETING_PREVIEW_KEY ?? null;

const CLIENT = /^[a-z0-9][a-z0-9-]{1,62}$/;

/** The preview's bytes, or null when there is none. */
export async function readPreview(folder: string, client: string,
  job: string): Promise<Buffer | null> {
  if (!CLIENT.test(client) || !isJob(job)) return null;
  try {
    return await readFile(join(folder, client, job, "preview.jpg"));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}
