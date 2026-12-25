// The spam guard: pure, no network, nothing kept. A trap field no
// person sees or a message that is mostly links refuses it, and the
// answer names the reasons for the client's log, never the visitor's
// words. A doubtful time (too fast, over a day old, from the future)
// never drops a send: a real person can be any of these, so it goes to
// the client marked.
export type SpamInput = {
  trap: string | undefined; openedAt: number; now: number;
  name: string; message: string | undefined;
};
export type Spam = { spam: boolean; reasons: string[];
  doubts: string[] };

/** Least milliseconds a person needs from opening to sending. */
export const MIN_FILL_MS = 3_000;
export const MAX_FILL_MS = 24 * 3_600_000;
/** Most links a message may carry. */
export const MAX_LINKS = 1;
const LINKS = /(https?:\/\/|www\.)\S+/gi;
const LINK = /(https?:\/\/|www\.)\S+/i;
const MARKUP = /<\s*\/?\s*(a|script|iframe|img)\b/i;

export function judgeSpam(i: SpamInput): Spam {
  const reasons: string[] = [];
  const doubts: string[] = [];
  const took = i.now - i.openedAt;
  if ((i.trap ?? "") !== "") reasons.push("trap field filled");
  if (took < MIN_FILL_MS) doubts.push("sent faster than a person types");
  if (took > MAX_FILL_MS) doubts.push("form opened over a day ago");
  const links = (i.message ?? "").match(LINKS)?.length ?? 0;
  if (links > MAX_LINKS) reasons.push(`${links} links in the message`);
  if (LINK.test(i.name) || MARKUP.test(i.name)
    || MARKUP.test(i.message ?? "")) reasons.push("link or markup");
  return { spam: reasons.length > 0, reasons, doubts };
}
