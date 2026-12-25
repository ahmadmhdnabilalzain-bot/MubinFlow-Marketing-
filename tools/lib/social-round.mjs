// A social piece gets one free round of changes (5ba): a count of one is
// right only where the text is about a social piece or its pack of
// posts, and never where it is said of a website or a logo (4qr: two).
const SOCIAL = /\bsocial\b|\b5ba\b|\bpieces?\b|\bposts?\b/i;
const SITE = "(?:website|logo)s?\\b";
const BEFORE = new RegExp(`${SITE}[^.;,]{0,30}$`, "i");
const AFTER = new RegExp(`^[^.;,]{0,15}\\b${SITE}`, "i");

/** Whether the one-round phrase at `index` of `text` is the social one. */
export function socialOneRound(text, index, phrase) {
  const before = text.slice(Math.max(0, index - 40), index);
  const after = text.slice(index + phrase.length);
  return SOCIAL.test(text) && !BEFORE.test(before) && !AFTER.test(after);
}
