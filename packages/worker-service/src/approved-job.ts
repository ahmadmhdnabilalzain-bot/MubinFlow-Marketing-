// The post step as the service's tick runs it: what became a post is
// reported, and what cannot be one reaches the account manager.
import { TEAM_QUEUE } from "@payroll/contract";
import { openTeamRow } from "@payroll/contract";
import { storeApprovedPosts } from "./approved-posts";
import { filmsWatched } from "./film-watch-job";
import { jobFailed, type JobEnv, type JobRan } from "./jobs";

/** Once for each piece and reason, never at every tick. */
async function fileLeft(e: JobEnv, client: string, piece: string,
  why: string, at: string): Promise<void> {
  const key = `${client}/piece/${piece}/${why.replace(/\W+/g, "-")}`;
  if (await e.records.get(TEAM_QUEUE, key)) return;
  await openTeamRow(e.records, key, { client, piece,
    seat: "account-manager", kind: "piece-not-posted", status: "open", at,
    reasons: [why], by: { kind: "system", id: "piece-post" } });
}

/** Each approved piece not yet a post becomes one, held for the client.
 * A host with no document store has no pieces. */
export async function approvedPieces(e: JobEnv, client: string,
  at: string, out: JobRan[]): Promise<void> {
  const s = e.host?.ports?.store;
  if (typeof s?.list !== "function" || typeof s.create !== "function") {
    return;
  }
  try {
    for (const r of await storeApprovedPosts(s, client, at,
      e.host.filmCheck)) {
      if (r.state === "left") await fileLeft(e, client, r.piece, r.why, at);
      else out.push({ job: `piece-post:${r.piece}`, slot: r.piece,
        state: "done" });
    }
    await filmsWatched(e, s, client, at);
  } catch (x) { out.push(jobFailed("piece-post", client, at, x)); }
}
