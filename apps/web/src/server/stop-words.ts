// What a client writes when they ask us to stop: words a recogniser looks
// for, never shown. It errs towards a row: one more row costs a person a
// minute, and nothing is stopped by it.
const NOT = "(?<!\\b(?:not|never)\\s|n't\\s|n’t\\s)";
const ENDS = "(?:stop|cancel|end|terminate|discontinue|pause)";
const OURS = "(?:service|subscription|order|contract|package)";
const WORK = `(?:${OURS}|project|work|working|campaigns?|ads?|everything`
  + "|it all)";

export const STOP_WORDS: readonly RegExp[] = [
  new RegExp(`\\b(?:i|we)(?: want| wish| need| would like|['’]d like`
    + `| have decided) to ${ENDS}\\b`, "i"),
  new RegExp(`\\b(?:please|can you|could you|kindly)\\s+${ENDS}\\s+`
    + `(?:all\\s+)?(?:(?:the|our|my|this|these)\\s+)?${WORK}\\b`, "i"),
  new RegExp(`${NOT}\\b(?:cancel|terminate|end|stop)\\s+(?:our|my)\\s+`
    + `${OURS}\\b`, "i"),
  // "I want to cancel / stop", Gulf and standard forms
  new RegExp("(?:أريد|اريد|أبي|ابي|أبغي|ابغي|أبا|نريد|نبي|ودي|ودنا)"
    + "\\s*(?:أن\\s*)?(?:إلغاء|الغاء|ألغي|الغي|نلغي|إيقاف|ايقاف|أوقف"
    + "|اوقف|نوقف)"),
  // "cancel / stop the service, the order, ..."
  new RegExp("(?:ألغوا|الغوا|أوقفوا|اوقفوا|وقفوا|وقّفوا)\\s+(?:الخدمة|الطلب"
    + "|الاشتراك|العمل|الشغل|الإعلانات|الاعلانات|الحملة|كل)"),
];
