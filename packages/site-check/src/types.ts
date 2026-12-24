// What the checker is asked, and what it gives back. Pictures are
// bytes here; the host stores them as the client's files.
export type CheckStatus = "PASS" | "FAIL" | "INFO";

/** One check: verdict, evidence and the never-list items it serves. */
export type CheckItem = {
  id: string; status: CheckStatus; evidence: string; never: string[];
};

export type CheckPicture = { width: number; bytes: Uint8Array;
  extension: "png" | "jpg" };
export type CheckFrame = CheckPicture & { fromTop: number };

export type SiteCheckOptions = {
  /** The page to check, whole address. */
  url: string;
  lang: "en" | "ar";
  /** Of the settled widths; narrow to wide order is not required. */
  widths: readonly number[];
  /** Hosts the page may stay on; the page's own host if unset. */
  hosts?: readonly string[];
  /** Pages served from this machine (a preview, a test). */
  allowLocal?: boolean;
  upstream?: string;
  chromium?: string;
  /** Seconds the whole check may take. */
  seconds?: number;
  /** Scroll frames kept at each of the narrowest and widest width. */
  framesPerWidth?: number;
};

export type SiteCheckRun = {
  checks: CheckItem[]; pictures: CheckPicture[]; frames: CheckFrame[];
  /** What was left out or not run, said. */
  notes: string[];
};

/** The page was refused: it left the site, or the door said no. */
export class CheckRefused extends Error {
  override name = "CheckRefused";
}
/** The check could not run or ran out of time. */
export class CheckFailed extends Error {
  override name = "CheckFailed";
}
