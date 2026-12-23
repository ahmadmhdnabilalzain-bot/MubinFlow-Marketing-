// Study an account end to end: list, download, watch, find, report.
import path from "node:path";
import { buildDossier } from "./dossier";
import { accountMedians } from "./dossier-parts";
import type { PieceDossier } from "./dossier-types";
import { writeDossier } from "./dossier-write";
import { findings } from "./findings";
import { listPosts, STUDY_LIMIT } from "./list";
import { dirName, studyPiece } from "./piece";
import { writeReport, type Account } from "./report";
import type { Seams } from "./types";

export interface StudyOptions {
  handle: string; role: "client" | "rival";
  /** Where files are kept; must be outside git. */
  workDir: string;
  /** Client product words: topics the account may leave unused. */
  topics?: string[]; now: Date;
  /** Most recent posts to study; default STUDY_LIMIT (30). */
  limit?: number;
  /** Write a dossier per piece; the rate is the estimated cost of one
   * second of film described. Off when absent. */
  dossier?: { ratePerSecond: number };
}

export async function studyAccount(seams: Seams, o: StudyOptions):
Promise<Account> {
  // The handle names a folder under workDir.
  if (!/^[A-Za-z0-9._]{1,30}$/.test(o.handle) || /^\.+$/.test(o.handle)) {
    throw new Error("not an Instagram user name");
  }
  const listing = await listPosts(seams.source, o.handle,
    { limit: o.limit ?? STUDY_LIMIT });
  const pieces = [];
  const dossiers: PieceDossier[] = [];
  const medians = accountMedians(listing.posts);
  for (const post of listing.posts) {
    if (post.media.length === 0) continue; // nothing to study
    const dir = path.join(o.workDir, o.handle, dirName(post.id));
    const piece = await studyPiece(post, seams, dir);
    pieces.push(piece);
    if (o.dossier) {
      const d = await buildDossier(piece, { seams, handle: o.handle, dir,
        cacheDir: path.join(o.workDir, ".dossier-cache"), medians,
        ratePerSecond: o.dossier.ratePerSecond });
      writeDossier(d);
      dossiers.push(d);
    }
  }
  return { handle: o.handle, role: o.role, listing, pieces,
    ...(o.dossier ? { dossiers } : {}),
    findings: findings(pieces, o.topics ?? [], o.now) };
}

/** Study and write the report in one go; returns the account and path. */
export async function studyAndReport(seams: Seams, o: StudyOptions) {
  const account = await studyAccount(seams, o);
  const report = await writeReport(account,
    path.join(o.workDir, o.handle, "report"));
  return { account, report };
}
