// The one source of a known cause for the comment watch: what the
// client says happened, filed by a signed-in act on their ads page.
// Nothing else we hold ties a comment to a cause (a comment carries no
// post, and a spike is not proof of anything), so a cause is only ever
// what a person states. It is not a finding that the claim is true.
import type { SpikeComment } from "../../engine/src/marketing/spike-detect";
import type { AdsPlatform } from "./ads-ports";

/** How long a filed cause counts. [judgment] */
export const CAUSE_DAYS = 7;

export type CrisisCause = { id: string; at: string; by: string;
  signedInAs: string; about: AdsPlatform | "all"; words: string };

/** The client's own causes that still count at `now`. */
export function liveCauses(all: CrisisCause[], client: string, now: string):
CrisisCause[] {
  const from = new Date(Date.parse(now) - CAUSE_DAYS * 864e5).toISOString();
  return all.filter((x) => x.signedInAs === client && x.at <= now
    && x.at >= from);
}

/** The cause behind one subject's comments, if the client filed one
 * since they last lifted a hold on it. */
export function causeFor(live: CrisisCause[], comments: SpikeComment[],
  subject: string, liftedAt = ""): CrisisCause | undefined {
  const on = new Set(comments.filter((c) => c.subject === subject)
    .map((c) => c.platform));
  return live.find((x) => x.at > liftedAt
    && (x.about === "all" ? on.size > 0 : on.has(x.about)));
}

/** The filed cause behind each subject that has one. */
export function causesBySubject(filed: CrisisCause[], client: string,
  now: string, comments: SpikeComment[],
  lifted: Record<string, string>): Map<string, CrisisCause> {
  const live = liveCauses(filed, client, now);
  const why = new Map<string, CrisisCause>();
  for (const { subject } of comments) {
    const x = causeFor(live, comments, subject, lifted[subject]);
    if (x) why.set(subject, x);
  }
  return why;
}
