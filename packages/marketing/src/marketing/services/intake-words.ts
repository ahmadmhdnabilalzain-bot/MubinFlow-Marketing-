import { MARKETING_PUT_OFF } from "@payroll/contract";
// What a client types that is no answer yet (LEDGER 5dq): a put-off, a
// word that says nothing, a bare yes or no, in English and Arabic. Only
// whole answers are matched, so a fact that holds one of these words
// stands; what a list cannot tell the closing read judges.

/** Every mark a phone puts where an apostrophe goes. */
export const MARKETING_APOSTROPHES = /[\u2018\u2019\u02bc\u2032\u00b4`]/g;

/** One way of writing: no marks, tatweel or hamza, plain quotes. */
export const marketingSaidPlain = (s: string): string => s.normalize("NFC")
  .toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g, "")
  .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
  .replace(/\u0624/g, "\u0648").replace(/[\u0626\u0649]/g, "\u064a")
  .replace(MARKETING_APOSTROPHES, "'").replace(/\s+/g, " ").trim();

const ending = /[\s.!,?:;\u060c\u061b\u061f\-]+$/;
export const marketingSaidBare = (s: string) =>
  marketingSaidPlain(s).replace(ending, "");

const rx = (source: string) => new RegExp(marketingSaidPlain(source), "u");

/** Words around an answer that carry none of it. */
const FILLER = "honestly|well|um+|hm+|sorry|actually|tbh|to be honest|so|"
  + "please|thanks|thank you|inshallah|man|lol|bro|haha|يا أخي|"
  + "والله|بصراحة|صراحة|يعني|آسف|"
  + "إن شاء الله|انشالله|انشاءالله";
const LEADING = rx(`^((${FILLER})( |$))+`);
const TRAILING = rx(`( (${FILLER}))+$`);
const unfilled = (clause: string) =>
  clause.replace(LEADING, "").replace(TRAILING, "").trim();

/** The sentences and halves of an answer. */
const clauses = (v: string) => marketingSaidPlain(v)
  .split(/[.,;:!?\u060c\u061b\u061f\n]+| but | لكن | بس |(?:^| )اما /)
  .map((c) => unfilled(c.trim())).filter(Boolean);

const joined = (l: readonly string[]) => l.join("|");
const BEGINS = rx(`^(${joined(MARKETING_PUT_OFF.begins)})`
  + "(?=$|[\\s.,!?،؛؟])");
const ALONE = rx(`^(${joined(MARKETING_PUT_OFF.alone)})$`);
const RETRACTS = rx(`(${joined(MARKETING_PUT_OFF.retracts)})`);

const NONES = rx(`^(${joined(MARKETING_PUT_OFF.nones)})$`);
/** The words with the please and thanks around them left off. */
export const marketingSaidAlone = (text: string) =>
  unfilled(marketingSaidWords(text));

const ASKS = /[?؟]/u;
/** The whole message is one plain yes of the list, and no question. */
export const marketingConfirms = (text: string) =>
  !ASKS.test(text) && CONFIRMS.test(marketingSaidWords(text));

/** They know of none, said as not knowing any. */
export const marketingKnowsNone = (value: string) =>
  NONES.test(unfilled(marketingSaidBare(value)));

const YESES = joined(MARKETING_PUT_OFF.confirms);
const CONFIRMS = rx(`^(${YESES})$`);

/** The words alone: no punctuation or emoji between them. */
export const marketingSaidWords = (text: string) => marketingSaidPlain(text)
  .replace(/[.,!?:;…"“”«»()،؛؟-]+|\p{Extended_Pictographic}|\ufe0f/gu, " ")
  .replace(/\s+/g, " ").trim();

/** What they say takes back the answer they gave. */
export const marketingRetracts = (value: string) =>
  RETRACTS.test(marketingSaidPlain(value));

const WHEN = rx("^(later|soon|tomorrow|tmrw|tmr|today|tonight|next week|"
  + "after the weekend|غدا|باكر|بكرا|بكرة|اليوم|قريبا|الأسبوع "
  + "(الجاي|القادم))$");

const off = (c: string) => BEGINS.test(c) || ALONE.test(c);
/** A clause that gives nothing: a put-off, a when, or an empty word. */
const hollow = (c: string) => off(c) || WHEN.test(c)
  || SAYS_NOTHING.some((p) => p.test(c));

/** Nothing but a put-off, to the last word: what a name line refuses. */
export function marketingOnlyPutOff(value: string): boolean {
  const all = clauses(value);
  // one beginning after another, until nothing is left
  const whole = (c: string): boolean => {
    if (ALONE.test(c) || WHEN.test(c)) return true;
    const n = BEGINS.exec(c)?.[0].length ?? 0;
    return n > 0 && (n === c.length || whole(c.slice(n).trim()));
  };
  return all.length > 0 && all.every(whole) && all.some(off);
}

/** The client puts the answer off: a clause begins so, and no other
 * clause says something. */
export function marketingPutOff(value: string): boolean {
  const all = clauses(value);
  return all.some(off) && all.every(hollow);
}

const EN_SAYS = "fine|good|nice|great|excellent|best|standard|normal|"
  + "average|regular|usual|same|quality|good quality|high quality|various|"
  + "different|many|a lot|lots|many things|nothing special|everyone|"
  + "everybody|anyone|anybody|all|all people|all customers|everything|"
  + "anything|all of them|all of it|it depends|depends|as usual|as before|"
  + "whatever|whoever|we do everything|many services|various services|"
  + "quality products|we are the best|3adi|tamam";
const EN_OF = "prices?|service|quality|people|customers|clients|ones?|"
  + "stuff|things?|work";
const AR_SAYS = "عادي|عادية|عاديين|الكل|للكل|الجميع|للجميع|كل الناس|"
  + "كل العالم|أي أحد|أي شخص|الناس|زين|زينة|تمام|طيب|ممتاز|كويس|حلو|"
  + "مناسب|منيح|جيد|مثل العادة|كالعادة|العادة|مثل قبل|قياسي|يعتمد|حسب|"
  + "على حسب|أشياء كثيرة|كل شي|كل شيء|كلها|كلهم|جميعها|خدمات متنوعة";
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
  ALL.test(unfilled(marketingSaidBare(value)));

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
    || WHEN.test(c) || off(c));
}

const YES_ONE = "yes|sure|ok|okay|yeah|yep|yup|of course|definitely|"
  + "approved?|confirm(ed)?|looks good|نعم|أيوه|أيوا|إي|أي|أكيد|موافقة?|"
  + "أوافق|تمام|حسنا|أكد|تم التأكيد|إيه|اي والله|أوكي";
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
