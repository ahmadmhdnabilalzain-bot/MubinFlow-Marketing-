// The profile study's ports over the `ig-study` package (LEDGER 4um,
// 4uo): the client's and each rival's page is read by `studyAccount`
// through the seams the host is given (its own reader; no paid
// scraping service is named here), and the report is
// `buildProfileReport`. The seams are the host's; a host with none
// has no study port and the order's study step says so.
import {
  buildProfileReport, studyAccount, type Account, type ProfileReport,
  type Seams,
} from "@payroll/marketing-ig-study";
import type { StudyPorts } from "./study-order";

export type IgStudyOptions = {
  /** Where the study keeps its files; outside git. */
  workDir: string; now: () => Date;
  /** The most recent posts read of each page. */
  limit?: number;
  /** Words of the client's product, for topics left unused. */
  topics?: string[];
};

/** The ports of `studyOrder` over the study package. */
export function igStudyPorts(seams: Seams, o: IgStudyOptions):
StudyPorts<Account, ProfileReport> {
  return {
    read: (handle, role) => studyAccount(seams, { handle, role,
      workDir: o.workDir, now: o.now(),
      ...(o.limit ? { limit: o.limit } : {}),
      ...(o.topics ? { topics: o.topics } : {}) }),
    report: (entries) => buildProfileReport(entries),
  };
}
