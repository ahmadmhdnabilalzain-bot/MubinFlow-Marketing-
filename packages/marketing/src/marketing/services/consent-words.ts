// The word lists are only a net behind the agent that declares what the
// client said: they can stop a use, never grant one, and never keep a
// no. A refusal word with a word for a picture or a person, in a message
// the agent did not declare, holds it in doubt.
import { MARKETING_APOSTROPHES } from "./intake-words";

/** One spelling of each letter, no harakat, one space, lower case. */
export function marketingPlain(words: string): string {
  return words.normalize("NFKC").toLowerCase()
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(MARKETING_APOSTROPHES, "'").replace(/\s+/g, " ").trim();
}

const word = (list: string) => new RegExp(`(^|[^\\p{L}])(${list})`
  + "(?![\\p{L}])", "u");
const REFUSAL = word("no|nope|not|never|none|nah|stop|refused?|object|"
  + "don'?t|do ?n[o']t|can'?t|cannot|won'?t|without|remove|delete|withdraw|"
  + "لا|ولا|لاء|كلا|لن|ليس|ليست|مو|مب|مش|ما|بدون|ارفض|نرفض|رفض|مرفوض|"
  + "توقف|اوقف|وقفوا|ممنوع|احذف|احذفو|احذفوا|شيل|شيلو|شيلوا|اسحب");
const OF_A_PERSON = word("pictures?|photos?|images?|pics?|faces?|person|"
  + "people|me|myself|family|daughter|son|wife|husband|kids?|child|"
  + "children|mother|father|(ال)?صور[هتي]*|صورتنا|صوره|(ال)?وجه[ي]?|"
  + "وجوه(نا)?|بنتي|ولدي|عيالي|اطفالي|زوجتي|زوجي|اهلي|عايلتي|عائلتي|انا");

export const marketingRefusalWord = (text: string): boolean =>
  REFUSAL.test(marketingPlain(text));

/** The net: something of a picture or a person seems refused. */
export const marketingNet = (text: string): boolean => {
  const t = marketingPlain(text);
  return REFUSAL.test(t) && OF_A_PERSON.test(t);
};
