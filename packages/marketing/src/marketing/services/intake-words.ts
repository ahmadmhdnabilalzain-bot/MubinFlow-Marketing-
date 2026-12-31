// What a client types that is no answer yet (LEDGER 5dq): a put-off, a
// word that says nothing, a bare yes or no, in English and Arabic. Only
// whole answers are matched, so a fact that holds one of these words
// stands; what a list cannot tell the closing read judges.

/** One way of writing: no marks, tatweel or hamza, plain quotes. */
export const marketingSaidPlain = (s: string): string => s.normalize("NFC")
  .toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g, "")
  .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
  .replace(/\u0624/g, "\u0648").replace(/[\u0626\u0649]/g, "\u064a")
  .replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();

const ending = /[\s.!,?:;\u060c\u061b\u061f\-]+$/;
export const marketingSaidBare = (s: string) =>
  marketingSaidPlain(s).replace(ending, "");

const rx = (source: string) => new RegExp(marketingSaidPlain(source), "u");

/** Words around an answer that carry none of it. */
const FILLER = "honestly|well|um+|hm+|sorry|actually|tbh|to be honest|so|"
  + "please|thanks|thank you|inshallah|والله|بصراحة|صراحة|يعني|آسف|"
  + "إن شاء الله|انشالله|انشاءالله";
const LEADING = rx(`^((${FILLER})( |$))+`);
const TRAILING = rx(`( (${FILLER}))+$`);
const unfilled = (clause: string) =>
  clause.replace(LEADING, "").replace(TRAILING, "").trim();

/** The sentences and halves of an answer. */
const clauses = (v: string) => marketingSaidPlain(v)
  .split(/[.,;:!?\u060c\u061b\u061f\n]+| but | لكن | بس /)
  .map((c) => unfilled(c.trim())).filter(Boolean);

/** What may follow a put-off and leave it one. */
const EN_TAIL = "it|that|this|them|those|these|you|u|me|know|back|to|the|"
  + "and|with|my|our|a|an|on|of|about|what|how|much|many|if|so|yet|now|"
  + "right|exactly|sure|one|all|first|again|check|confirm|details?|info|"
  + "information|answer|price|prices|date|number|address|list|menu|logo|"
  + "licen[cs]e|files?|photos?|pictures?|documents?|name|partner|boss|"
  + "manager|team|owner|husband|wife|later|soon|tomorrow|tmrw|tmr|today|"
  + "tonight|next|week|month|day|time|moment|bit|sec|second|after|weekend|"
  + "eid|ramadan";
const AR_TAIL = "لك|لكم|إليك|إليكم|عليك|عليكم|غدا|باكر|بكرا|بكرة|بعدين|"
  + "لاحقا|قريبا|اليوم|الليلة|الأسبوع|الشهر|الجاي|القادم|بعد|العيد|"
  + "رمضان|مرة|ثانية|هذا|الشي|الموضوع|وأرد|وارد|السعر|الأسعار|التفاصيل|"
  + "الشعار|الصور|الملف|الرخصة|القائمة|الآن|الحين|مع|شريكي|المدير";

const SEND = "send|share|tell|give|forward|email|provide|confirm|check|"
  + "update|let|get|see|think|ask|find out|look|come";
const EN_PUT = "(maybe |perhaps )?later( on)?|maybe|perhaps|tbd|tba|tbc|"
  + "to be (decided|confirmed|advised)|not (yet|sure|now)|"
  + "(i )?(really )?(don't|dont|do not) know|i? ?dunno|idk|"
  + "(i (have |'ve )?)?no (idea|clue)|(i'm|im|i am) (not sure|unsure)|"
  + "(i )?(can't|cant|cannot) say|(get|getting) back|ask me|remind me|"
  + "give me|i (have|'ve got) (a |some |a few )?questions?( first)?|"
  + "((i|we) ?('ll|will|shall|am going to|are going to|gonna|"
  + "have to|need to|must)|i'll|we'll|ill|will|gonna|need to|have to|"
  + `let me) (${SEND})`;

const AR_VERB = "(سأ|سن|س|ب|بأ|راح أ|راح ن|رح أ|رح ن|سوف أ|سوف ن|حأ)"
  + "(رسل|بعث|خبر|قول|عطي|تأكد|أكد|شوف|رجع|عود|رد|سأل|دز|طرش)"
  + "(ه|ها|هم|ك|كم|لك|لكم)?";
const AR_PUT = "بعدين|لاحقا|فيما بعد|بعد شوي|ليس الآن|مو الحين|مش الآن|"
  + "(ما|مو|مب|مش) ?(أدري|أعرف|عرف|متأكدة?)|مدري|لا (أعرف|أعلم|أدري)|"
  + "(لست|غير) متأكد(ا|ة)?|(ما ?عندي|ليس لدي|ما لدي) (فكرة|علم)|لا فكرة|"
  + "(خلني|خليني|دعني|لازم) (أتأكد|أشوف|أسأل|أفكر)|اسألني|ذكرني|"
  + `عندي (سؤال|أسئلة)|أرسل(ه|ها)|${AR_VERB}`;

const PUT_OFF = [rx(`^(${EN_PUT})( (${EN_TAIL}))*$`),
  rx(`^(${AR_PUT})( (${AR_TAIL}))*$`)];
const WHEN = rx("^(later|soon|tomorrow|tmrw|tmr|today|tonight|next week|"
  + "after the weekend|غدا|باكر|بكرا|بكرة|اليوم|قريبا|الأسبوع "
  + "(الجاي|القادم))$");

/** The client puts the answer off, or says there is none to give yet. */
export function marketingPutOff(value: string): boolean {
  const all = clauses(value);
  const off = (c: string) => PUT_OFF.some((p) => p.test(c));
  return all.some(off) && all.every((c) => off(c) || WHEN.test(c));
}

const EN_SAYS = "fine|good|nice|great|excellent|best|standard|normal|"
  + "average|regular|usual|same|quality|good quality|high quality|various|"
  + "different|many|a lot|lots|many things|nothing special|everyone|"
  + "everybody|anyone|anybody|all|all people|all customers|everything|"
  + "anything|all of them|all of it|it depends|depends|as usual|as before|"
  + "whatever";
const EN_OF = "prices?|service|quality|people|customers|clients|ones?|"
  + "stuff|things?|work";
const AR_SAYS = "عادي|عادية|عاديين|الكل|للكل|الجميع|للجميع|كل الناس|"
  + "كل العالم|أي أحد|أي شخص|الناس|زين|زينة|تمام|طيب|ممتاز|كويس|حلو|"
  + "مناسب|منيح|جيد|مثل العادة|كالعادة|العادة|مثل قبل|قياسي|يعتمد|حسب|"
  + "على حسب|أشياء كثيرة|كل شي|كل شيء|كلها|كلهم|جميعها";
const AR_OF = "أسعار|سعر|خدمة|جودة|شي|ناس|زباين|عملاء";

const SAYS_NOTHING = [rx(`^((just|only) )?(the )?(${EN_SAYS})`
  + `( (${EN_OF}))?$`), rx(`^((${AR_OF}) )?(${AR_SAYS})$`),
rx("^(we('ll| will)? see|you know( .{0,20})?)$")];

/** A whole answer that says nothing a stranger could work from. */
export function marketingSaysNothing(value: string): boolean {
  const all = clauses(value);
  return all.every((c) => SAYS_NOTHING.some((p) => p.test(c)));
}

const ALL = rx("^(all|all of (them|it)|everything|الكل|كلها|كلهم|كل شي|"
  + "كل شيء|جميعها)$");

/** Every one of what was offered. */
export const marketingSaysAll = (value: string) =>
  ALL.test(marketingSaidBare(value));

const PROMISE = [rx("^(((i|we) ?('ll|will|shall|am going to|are going to|"
  + "gonna|have to|need to|must)|i'll|we'll|ill|will|gonna|let me) "
  + "(send|share|forward|email)|sending)\\b.{0,60}$"),
rx("^(و)?(سأ|سن|ب|بأ|راح أ|راح ن|رح أ|رح ن|سوف أ|سوف ن|حأ)"
  + "(رسل|بعث|دز|طرش).{0,40}$")];

/** Nothing yet but a promise to send it. */
export function marketingPromised(value: string): boolean {
  const all = clauses(value);
  const promise = (c: string) => PROMISE.some((p) => p.test(c));
  return all.some(promise) && all.every((c) => promise(c)
    || WHEN.test(c) || PUT_OFF.some((p) => p.test(c)));
}

const YES_ONE = "yes|sure|ok|okay|yeah|yep|yup|of course|definitely|"
  + "approved?|confirm(ed)?|looks good|نعم|أيوه|أيوا|إي|أي|أكيد|موافقة?|"
  + "أوافق|تمام|حسنا|أكد|تم التأكيد";
const YES = rx(`^(${YES_ONE}|no)([ ,،]+(we|they|i|it|do|does|is|are|have|`
  + `has|of course|please|thanks?|${YES_ONE}))*$`);
const NO = rx("^(no|nope|no thanks|لا|لأ|كلا)$");
const NONE = rx("^(none|nothing|لا شي|لا شيء|ولا شي|ما في|لا يوجد)$");

/** A yes and nothing else. */
export const marketingBareYes = (value: string) =>
  YES.test(marketingSaidBare(value))
  && !NO.test(marketingSaidBare(value));
export const marketingBareNo = (value: string) =>
  NO.test(marketingSaidBare(value));
export const marketingBareNone = (value: string) =>
  NONE.test(marketingSaidBare(value));
