// The words the live chat shows, in both languages: the waiting line
// follows the language the client writes in, not only the page's.
import type { Locale } from "../i18n/config";
import ar from "../messages/ar.json";
import en from "../messages/en.json";

export type TalkWords = typeof en.me.talk;
export const TALK_WORDS: Record<Locale, TalkWords> = {
  en: en.me.talk, ar: ar.me.talk };

const ARABIC = /\p{Script=Arabic}/u;
/** The client's own language, by their latest words. */
export const talkLang = (words: string | undefined, page: Locale): Locale =>
  words === undefined ? page : ARABIC.test(words) ? "ar" : "en";
