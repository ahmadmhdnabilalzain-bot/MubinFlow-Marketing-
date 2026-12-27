// A post's files and settings, made ready at the moment of sending: each
// file uploaded once (the same bytes are never uploaded twice, whatever
// the platform), the public address attached as `mediaItems`, and for
// TikTok the creator's allowed settings with a dry run first. The upload
// ids come back so the post's record names the file that was posted.
import {
  mediaItem, shaOf, tiktokSettingsFor, type createZernio,
  type MediaFile,
  type TiktokChoice,
} from "@payroll/marketing-connect-zernio";
import type { ServiceRecords } from "./records";

type Zernio = ReturnType<typeof createZernio>;
const MEDIA = "schedule-media";
export type Uploaded = { name: string; sha256: string; key: string };

/** The SHA-256 of each film among a post's files. */
export const filmsOf = (files: readonly MediaFile[] = [],
  theirs: readonly string[] = []) =>
  filmFiles(files, theirs).map((f) => f.sha);

/** Each film of ours among a post's files, by name and SHA-256. A file
 * the client's own order record holds is theirs, not ours to watch. */
export const filmFiles = (files: readonly MediaFile[] = [],
  theirs: readonly string[] = []) =>
  files.filter((f) => f.contentType.startsWith("video/"))
    .map((f) => ({ name: f.name, sha: shaOf(f) }))
    .filter((f) => !theirs.includes(f.sha));

/** Uploads what has not been uploaded; the items to attach. */
export async function attach(records: ServiceRecords, z: Zernio,
  client: string, files: readonly MediaFile[]) {
  const items: ReturnType<typeof mediaItem>[] = [];
  const uploads: Uploaded[] = [];
  for (const f of files) {
    const sha = shaOf(f);
    const key = `${client}/${sha}`;
    let kept = await records.get<{ publicUrl: string; key: string }>(
      MEDIA, key);
    if (!kept) {
      const up = await z.upload(f);
      kept = { publicUrl: up.publicUrl, key: up.key };
      await records.put(MEDIA, key, kept);
    }
    items.push(mediaItem(kept.publicUrl, f));
    uploads.push({ name: f.name, sha256: sha, key: kept.key });
  }
  return { items, uploads };
}

/** TikTok's settings for an account, and the dry run that says whether
 * the post can be published; or why not. */
export async function tiktokReady(z: Zernio, accountId: string,
  choice: TiktokChoice | undefined,
  dry: (settings: Record<string, unknown>) => Promise<boolean>):
  Promise<{ settings: Record<string, unknown> } | { refused: string }> {
  if (!choice) return { refused: "tiktok-choices-missing" };
  const s = tiktokSettingsFor(await z.tiktokInfo(accountId), choice);
  if ("refused" in s) return { refused: "tiktok-settings" };
  return (await dry({ ...s })) ? { settings: { ...s } }
    : { refused: "tiktok-dry-run" };
}
