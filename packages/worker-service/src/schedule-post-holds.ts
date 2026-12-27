// A hold is not a try: the post is judged before it is queued, waits while
// the cause stands, and goes on by itself once it clears. The client is
// told once for each cause and the team has the matter.
import { marketingClientLine } from "@payroll/contract";
import { gulfDate } from "./ads-core";
import { delayMatter, delayed, delayPassed, type Words } from "./delay-lines";
import { tell, type ContentPiece, type Run } from "./schedule-core";
import { clearMatter, fileMatter } from "./schedule-post-matter";
import { filmsOf } from "./schedule-media";
import { postHolds } from "./schedule-post-release";
import { postWords } from "./delay-late";

// each sentence is said only of what did happen
const WHY: readonly [RegExp, string][] = [
  [/^(send-failed|talk-not-confirmed)$/, "we could not send it yet"],
  [/^client-paused$/,
    "your account is paused, and it goes once the pause ends"],
  [/^tiktok-choices-missing$/, "your TikTok choices for it are missing"],
  [/^zernio-/, "the platform refused it"],
  [/^(check-refused$|policy-|release-|flagged-)/,
    "it did not pass our checks"],
];

/** Why a post waits, as one of our own sentences; a reason we do not
 * know says only that it was stopped on our side. */
export const heldWhy = (why: readonly string[]): string =>
  WHY.find(([code]) =>
  why.some((w) => code.test(w)))?.[1] ?? "something on our side stopped it";

/** The line of a post that waits, naming it by its day and platform. */
export function heldPost(r: Run, piece: string,
  reasons: readonly string[]): Words {
  // only one of our own sentences: never an error's or a seat's words
  const why = heldWhy(reasons);
  const slot = r.s.planned[piece];
  const on = r.s.linked.find((a) => a.accountId === slot?.accountId);
  const post = postWords({ id: piece, ...(slot ? {
    day: gulfDate(slot.publishAt) } : {}),
  ...(on ? { platform: on.platform } : {}) });
  const line = (w: string) => marketingClientLine(
    "schedule-order.heldPost", { post: w, why });
  return { en: line(post.en).en, ar: line(post.ar).ar };
}

/** Whether the post waits; said and filed when it does. */
export async function heldBeforeQueue(r: Run, x: ContentPiece):
  Promise<boolean> {
  let why: string[];
  try {
    why = await postHolds(r.e, { client: r.client, order: r.order,
      piece: x.id, platform: x.platform, words: x.caption,
      fingerprint: x.fingerprint, how: r.s.approvals[x.id]!.how, at: r.at,
      films: filmsOf(x.media, x.theirs) });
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
  await heldLine(r, x.id, why, heldPost(r, x.id, why));
  return true;
}

/** A post that waits is one matter, whatever its reasons become. */
export async function heldLine(r: Run, piece: string,
  why: readonly string[], line: Words) {
  await delayed(r.e, r.client, {
    matter: delayMatter(`schedule-order:${r.order}`, `post-${piece}`),
    at: r.at, first: line,
    key: `schedule/${r.order}/held/${piece}/${why.join("-")}` });
}
