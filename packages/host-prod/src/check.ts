// The delivery profiles' checker as every connector's `check`: a file
// that is off its platform's profile is refused before any upload, in
// the profile's own words. The bytes are written to a private file for
// the measuring and removed again.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  checkFile, getProfile,
} from "@payroll/marketing-delivery-profiles";

/** Profile by platform and kind, where a connector names no profile. */
const TABLE: Record<string, string> = {
  "instagram:image": "instagram.feed-image",
  "instagram:carousel": "instagram.carousel-item",
  "instagram:short-video": "instagram.reel",
  "instagram:video": "instagram.reel",
  "instagram:story": "instagram.story-video",
  "facebook:image": "facebook.photo", "facebook:short-video":
    "facebook.reel", "facebook:video": "facebook.reel",
  "facebook:story": "facebook.reel-story",
  "tiktok:short-video": "tiktok.short-film", "tiktok:video":
    "tiktok.short-film", "tiktok:image": "tiktok.photo",
  "youtube:video": "youtube.long-film", "youtube:short-video":
    "youtube.short", "youtube:image": "youtube.thumbnail",
  "linkedin:image": "linkedin.link-image", "linkedin:video":
    "linkedin.video", "linkedin:document": "linkedin.document",
  "x:image": "x.image", "x:gif": "x.gif", "x:video": "x.video",
  "snapchat:video": "snapchat.story-video",
  "snapchat:short-video": "snapchat.story-video",
  "google-business-profile:image": "gbp.photo",
  "google-business-profile:video": "gbp.video",
};

/** A file to check: its bytes (small), or the path where it lies on
 * disk (a film, which is never held whole). */
export type CheckInput = { client: string; platform: string; kind: string;
  file: string; bytes?: Uint8Array; path?: string; profile?: string;
  /** Rule 5ai: animation, cinematic or film; a film needs one. */
  rateClass?: string | undefined;
  /** The file's recorded holds (rule 5ai). */
  holds?: { from: number; to: number }[] | undefined };
export type CheckAnswer = { ok: true }
  | { ok: false; differences: string[] };

const classNamed = (c: string | undefined) => c === "animation"
  || c === "cinematic" || c === "film" ? c : undefined;

/** The checker. `today` is the Gulf date of the check. */
export function profileCheck(today: () => string):
  (i: CheckInput) => Promise<CheckAnswer> {
  return async (i) => {
    const id = i.profile ?? TABLE[`${i.platform}:${i.kind}`];
    const p = id ? getProfile(id) : undefined;
    if (!p) return { ok: false, differences: [
      `no delivery profile for ${i.platform} ${i.kind}`] };
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "profile-"));
    try {
      const file = i.path ?? path.join(dir, `file.${i.file.split(".")
        .pop() ?? "bin"}`);
      if (!i.path) fs.writeFileSync(file, i.bytes ?? new Uint8Array(),
        { mode: 0o600 });
      const r = await checkFile(file, p, { now: today(),
        rateClass: classNamed(i.rateClass), holds: i.holds });
      const stale = r.stale ? [r.stale.message] : [];
      for (const w of r.warnings ?? []) console.warn(w);
      const all = [...r.differences, ...stale];
      return all.length === 0 ? { ok: true }
        : { ok: false, differences: all };
    } catch {
      return { ok: false, differences: ["the file could not be measured"] };
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  };
}
