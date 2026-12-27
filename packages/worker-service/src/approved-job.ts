// The post step as the service's tick runs it: what became a post is
// reported, and what cannot be one reaches the account manager.
import { marketingAttentionHoldOf } from "@payroll/marketing/marketing";
import { storeApprovedPosts } from "./approved-posts";
import { jobFailed, type JobEnv, type JobRan } from "./jobs";

/** Once for each piece and reason, never at every tick. */
async function fileLeft(e: JobEnv, client: string, piece: string,
  why: string, at: string): Promise<void> {
  const key = `${client}/piece/${piece}/${why.replace(/\W+/g, "-")}`;
  if (await e.records.get("senior-queue", key)) return;
  await e.records.put("senior-queue", key, { client, piece,
    seat: "account-manager", kind: "piece-not-posted", status: "open", at,
    reasons: [why], by: { kind: "system", id: "piece-post" } });
}

const OPEN = ["stored", "held", "awaiting-holder"];
type Store = Parameters<typeof storeApprovedPosts>[0];

/** A held film nobody has watched: watching is our team's work, so it
 * stands on the team's page, once, until the piece is answered. The
 * client's own release is what lets it out, as the rule says. */
async function unwatched(e: JobEnv, s: Store, client: string,
  at: string): Promise<void> {
  const l = await s.list(client, "action");
  for (const { record: a } of l.ok ? l.records : []) {
    if (a.payload.type !== "post") continue;
    const key = `${client}/film/${a.id}`;
    const open = a.allowedBy.by === "awaiting" && OPEN.includes(a.state);
    const was = await e.records.get<{ status: string }>("senior-queue", key);
    if (!open) {
      if (was?.status === "open") {
        await e.records.put("senior-queue", key,
          { ...was, status: "released" });
      }
    } else if (!was
      && await marketingAttentionHoldOf(s, client, a.item)) {
      await e.records.put("senior-queue", key, { client, piece: a.id,
        seat: "account-manager", kind: "film-unwatched", status: "open", at,
        reasons: ["nobody has watched this film yet"],
        by: { kind: "system", id: "piece-post" } });
    }
  }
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
    await unwatched(e, s, client, at);
  } catch (x) { out.push(jobFailed("piece-post", client, at, x)); }
}
