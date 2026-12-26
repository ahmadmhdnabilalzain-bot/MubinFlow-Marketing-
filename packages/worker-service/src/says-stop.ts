// A person's plain "stop" in an answer: it acts at once, whatever the
// talk waits for. Any other word is kept and changes no silent hold.
const STOP = new RegExp("(^|[^\\p{L}])(stop|cancel|do not (send|use|post|"
  + "publish)|don['’]?t (send|use|post|publish)|أوقف|أوقفوا|توقف|توقفوا|"
  + "لا ترسل|لا ترسلوا|لا تنشر|لا تنشروا|ألغوا|إلغاء)($|[^\\p{L}])", "iu");

export const saysStop = (words: string): boolean => STOP.test(words);
