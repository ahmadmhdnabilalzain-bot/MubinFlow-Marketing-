// What the client's words are, decided by closed lists and by nothing
// else: a yes is a yes only when every part of every message is on the
// yes list. A condition, an exception, a question or a second thought
// is no yes. The lists can only refuse more, never grant more.

/** One spelling of each letter, no harakat, one space, lower case. */
export function marketingPlain(words: string): string {
  return words.normalize("NFKC").toLowerCase()
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[\u2019\u02bc]/g, "'").replace(/\s+/g, " ").trim();
}

const set = (list: readonly string[]) =>
  new Set(list.map(marketingPlain));

const YES = set(["yes", "yes please", "yes you can", "yes you may",
  "yes go ahead", "go ahead", "please do", "ok", "okay", "ok go ahead",
  "sure", "yes sure", "approved", "agreed", "i agree", "yes i agree",
  "fine", "thats fine", "that's fine", "yes thats fine", "thank you",
  "thanks", "نعم", "اي", "ايه", "ايوا", "ايوه", "اي نعم", "نعم من فضلك",
  "موافق", "موافقه", "موافقين", "نعم موافق", "تمام", "اوكي", "ماشي",
  "زين", "اكيد", "اي اكيد", "تفضل", "تفضلوا", "لا مانع",
  "ما عندي مانع", "شكرا", "يلا"]);
/** Politeness alone says nothing. */
const COURTESY = set(["thank you", "thanks", "شكرا"]);

const NO = set(["no", "no thanks", "no thank you", "nope", "no dont",
  "no don't", "please dont", "please don't", "dont", "don't", "do not",
  "actually no", "no actually", "i do not agree", "i don't agree",
  "لا", "لا شكرا", "لا ما ابي", "لا ما نبي", "مو موافق",
  "ما اوافق", "ارفض", "لا اوافق", "مب موافق", "كلا", "لاء", "مرفوض",
  "ما ابغى", "ما ابغي", "nah", "i object"]);

/** Words that take a yes back, whenever they come. */
const TAKEN_BACK = set(["stop using it", "stop using them", "dont use it",
  "don't use it", "dont use them", "don't use them", "take it down",
  "take them down", "remove it", "remove them", "i withdraw my consent",
  "i withdraw my permission", "لا تستخدموها", "لا تستخدموه",
  "لا تستعملوها", "شيلوها", "شيلوه", "احذفوها", "اسحب موافقتي",
  "ولا تستخدمونها", "لا تستخدمونها", "please remove it",
  "i'd rather you didn't", "i object"]);

/** The net: it only stops the use and has the client asked again. */
const NET = new RegExp([
  "(do not|don'?t|stop|no longer) (use|using|publish|publishing|show)",
  "take (it|them|that|this)( [a-z ]+)? (down|out)", "withdraw",
  "(remove|delete|erase) (it|them|that|this|the)", "i object",
  "rather you (didn'?t|not)", "مرفوض",
  "(لا|ما) ?(تستخدم|تستعمل|تنشر|تصور)", "(وقفوا|وقف) (استخدام|نشر)",
  "(شيلو|شيل|احذفو|احذف)", "(اسحب|سحبت) (ال)?موافق"].join("|"), "u");

const parts = (words: string) => marketingPlain(words)
  .split(/[.!,;\u060c\u061b\u2026\n]+/u).map((p) => p.trim())
  .filter(Boolean);

export type MarketingSaid = "yes" | "no" | "unclear";

/** What the answer to our question is: every message of it together. */
export function marketingSaid(messages: readonly string[]):
  MarketingSaid {
  const all = messages.flatMap(parts);
  if (all.some((p) => NO.has(p) || TAKEN_BACK.has(p))) return "no";
  const yes = all.every((p) => YES.has(p))
    && all.some((p) => !COURTESY.has(p));
  return all.length > 0 && yes && !messages.some(marketingTakesBack)
    ? "yes" : "unclear";
}

/** A message outside an answer: does it take a yes back (`no`), or
 * only put it in doubt (`unclear`)? */
export function marketingTakesBack(message: string):
  "no" | "unclear" | null {
  const all = parts(message);
  if (all.some((p) => TAKEN_BACK.has(p))) return "no";
  if (!NET.test(marketingPlain(message))) return null;
  // "no" and a thing to be taken away, in one message, is a no
  return all.some((p) => NO.has(p)) ? "no" : "unclear";
}
