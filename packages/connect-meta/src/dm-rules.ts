// The rules for direct messages, as the pages say them. Sources read
// 2026-12-10: developers.facebook.com Messenger Platform "Send a
// message" (updated Sep 28, 2026): the standard messaging window is
// 24 hours from the person's last message (up to 7 days only after a
// first message from a click-to-message ad, which this code cannot
// see, so it holds to 24 hours); a private reply is one message,
// sent within seven days of the comment. Instagram Messaging "Send a
// message" (updated Jul 2, 2026): text is UTF-8, 1,000 bytes or less.
// Message tags that reach past the window are not offered here.
export const WINDOW_MS = 24 * 3_600_000;
export const PRIVATE_REPLY_MS = 7 * 24 * 3_600_000;
export const MAX_TEXT_BYTES = 1000;

export type Verdict = { ok: true; closesAt: string }
  | { ok: false; reason: string };

const stamp = (ms: number) => new Date(ms).toISOString();

/** Whether a reply may go out now, from the person's last message. */
export function windowVerdict(lastUserAt: number | undefined,
  now: number): Verdict {
  if (lastUserAt === undefined || Number.isNaN(lastUserAt)) {
    return { ok: false, reason: "the person has sent no message, so no "
      + "24-hour window is open; only the person can open one" };
  }
  const closes = lastUserAt + WINDOW_MS;
  return now < closes ? { ok: true, closesAt: stamp(closes) }
    : { ok: false, reason: "outside the 24-hour window: the person's "
      + `last message was at ${stamp(lastUserAt)} and the window closed `
      + `at ${stamp(closes)}; no reply is sent` };
}

/** Whether a private reply to a comment may go out now. */
export function privateReplyVerdict(commentAt: number | undefined,
  now: number): Verdict {
  if (commentAt === undefined || Number.isNaN(commentAt)) {
    return { ok: false, reason: "the comment's time was not given, so "
      + "the seven days cannot be checked" };
  }
  const closes = commentAt + PRIVATE_REPLY_MS;
  return now < closes ? { ok: true, closesAt: stamp(closes) }
    : { ok: false, reason: "a private reply must go within seven days "
      + `of the comment (made ${stamp(commentAt)}); that time ended at `
      + stamp(closes) };
}

/** Whether words fit one message; returns the reason if not. */
export function textProblem(words: unknown): string | undefined {
  if (typeof words !== "string" || words.trim().length === 0) {
    return "words are needed";
  }
  const n = new TextEncoder().encode(words).length;
  return n > MAX_TEXT_BYTES ? `words are ${n} bytes; a message holds `
    + `${MAX_TEXT_BYTES} at most` : undefined;
}
