// A hold is not a try: the post is judged before it is queued, waits while
// the cause stands, and goes on by itself once it clears. The client is
// told once for each cause and the team has the matter.
import { delayMatter, delayed, delayPassed, type Words } from "./delay-lines";
import { tell, type ContentPiece, type Run } from "./schedule-core";
import { clearMatter, fileMatter } from "./schedule-post-matter";
import { filmsOf } from "./schedule-media";
import { postHolds } from "./schedule-post-release";
import * as say from "./schedule-order-texts";

export const heldWhy = (why: string[]) => why.includes("send-failed")
  || why.includes("talk-not-confirmed")
  ? "we could not send it yet"
  : why.includes("client-paused")
    ? "your account is paused, and it goes once the pause ends"
    : why.includes("tiktok-choices-missing")
    ? "your TikTok choices for it are missing"
    : "it did not pass our checks";

/** Whether the post waits; said and filed when it does. */
export async function heldBeforeQueue(r: Run, x: ContentPiece):
  Promise<boolean> {
  let why: string[];
  try {
    why = await postHolds(r.e, { client: r.client, order: r.order,
      piece: x.id, platform: x.platform, words: x.caption,
      fingerprint: x.fingerprint, how: r.s.approvals[x.id]!.how, at: r.at,
      films: filmsOf(x.media) });
  } catch {
    return true; // a read failed: judged again at the next tick
  }
  if (why.length === 0) {
    await clearMatter(r.e, r.client, r.order, x.id, r.at);
    await delayPassed(r.e, r.client,
      delayMatter(`schedule-order:${r.order}`, `post-${x.id}`), r.at);
    return false;
  }
  r.s.held[x.id] = why;
  await fileMatter(r.e, r.client, r.order, x.id, why.join(", "), r.at);
  await heldLine(r, x.id, why, say.held(x.id, heldWhy(why)));
  return true;
}

/** A post that waits is one matter, whatever its reasons become. */
export async function heldLine(r: Run, piece: string,
  why: readonly string[], line: Words) {
  await delayed(r.e, r.client, {
    matter: delayMatter(`schedule-order:${r.order}`, `post-${piece}`),
    at: r.at, person: true, first: line,
    key: `schedule/${r.order}/held/${piece}/${why.join("-")}` });
}
