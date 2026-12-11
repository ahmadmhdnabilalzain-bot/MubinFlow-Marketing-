// Study an account end to end: list, download, watch, find, report.
import path from "node:path";
import { findings } from "./findings";
import { listPosts } from "./list";
import { dirName, studyPiece } from "./piece";
import { writeReport, type Account } from "./report";
import type { Seams } from "./types";

export interface StudyOptions {
  handle: string; role: "client" | "rival";
  /** Where files are kept; must be outside git. */
  workDir: string;
  /** Client product words: topics the account may leave unused. */
  topics?: string[]; now: Date; cap?: number;
}

export async function studyAccount(seams: Seams, o: StudyOptions):
Promise<Account> {
  const listing = await listPosts(seams.source, o.handle, o.cap);
  const pieces = [];
  for (const post of listing.posts) {
    pieces.push(await studyPiece(post, seams,
      path.join(o.workDir, o.handle, dirName(post.id))));
  }
  return { handle: o.handle, role: o.role, listing, pieces,
    findings: findings(pieces, o.topics ?? [], o.now) };
}

/** Study and write the report in one go; returns the account and path. */
export async function studyAndReport(seams: Seams, o: StudyOptions) {
  const account = await studyAccount(seams, o);
  const report = await writeReport(account,
    path.join(o.workDir, o.handle, "report"));
  return { account, report };
}
