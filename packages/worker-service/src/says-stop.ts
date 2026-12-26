// A person's plain "stop" in an answer: it acts at once, whatever the
// talk waits for and however short it is. A sentence that says the
// opposite is no stop; any other word is kept and changes no silent hold.

/** An answer that is only this word is a stop. */
const BARE = new Set(["stop", "no", "cancel", "لا", "أوقف", "أوقفوا",
  "توقف", "توقفوا"]);

const STOP = new RegExp("(^|[^\\p{L}])(stop|cancel|do not (send|use|post|"
  + "publish)|don['’]?t (send|use|post|publish)|أوقف|أوقفوا|توقف|توقفوا|"
  + "لا ترسل|لا ترسلوا|لا تنشر|لا تنشروا|ألغوا|إلغاء)($|[^\\p{L}])", "iu");

/** "do not stop", "no need to cancel": the word, turned round. */
const TURNED = new RegExp("(^|[^\\p{L}])((don['’]?t|do not|never|not|no "
  + "need to|no reason to|without|needn['’]?t|shouldn['’]?t|can['’]?t|"
  + "cannot|won['’]?t|mustn['’]?t)($|[^\\p{L}])[^.!?,;]{0,24}?"
  + "(stop|cancel)|"
  + "(لا|بدون|دون|غير)($|[^\\p{L}])[^.!؟،,]{0,24}?(توقف|وقف|إيقاف|تلغ|ألغ|"
  + "إلغاء))", "iu");

const bare = (words: string) => words.toLowerCase()
  .replace(/[^\p{L}\p{N} ]/gu, "").trim();

export const saysStop = (words: string): boolean => BARE.has(bare(words))
  || (STOP.test(words) && !TURNED.test(words));
