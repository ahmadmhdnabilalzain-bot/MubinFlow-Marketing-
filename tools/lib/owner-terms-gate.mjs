// A pure check over any client-facing draft (a reply, post copy, website
// text, a brief): it refuses, naming the term and the offending line,
// when the draft breaks an owner term the tables alone did not hold.
// English and Arabic. Terms: 4gl (the agency does not post), 4qq and
// 4qy (pricing is parked), 4ru (no VAT), 4qt (we never host), 4rq (no
// quote or charge for extra rounds), 4kl (smart, not AI), 4sv and 4pu
// (the brand name).
// The seat runs it on every reply it drafts (tools/claude-seat.mjs).

import { readFileSync } from 'node:fs';
import { judgeSums, theirNumbers } from './money-figures.mjs';
import { unheld } from './site-build/names.mjs';

// A pattern written as alternatives, one per string.
const alt = (parts, flags = 'i') => new RegExp(parts.join('|'), flags);

const NEG_EN = alt(['\\b(not|never|no|cannot|can\'t|won\'t|don\'t',
  'doesn\'t|without)\\b']);
const NEG_AR = /(^|\s)(و?لا|و?لن|دون|بدون|غير)(\s|$)/;
// some match of the pattern has no negation just before it; the words
// that negated an earlier match do not count again
function plain(l, re) {
  let from = 0;
  for (const m of l.matchAll(new RegExp(re.source, `${re.flags}g`))) {
    const before = l.slice(Math.max(from, m.index - 45), m.index) + m[0];
    if (!(NEG_EN.test(before) || NEG_AR.test(before))) return true;
    from = m.index + m[0].length;
  }
  return false;
}

const POST = alt([
  '\\b(we|i)\\s+(will\\s+|can\\s+|shall\\s+|may\\s+|would\\s+)?'
    + '(post|publish|upload|schedule)\\b',
  '\\b(arrange|handle|take care of)\\s+(the\\s+)?(posting|publishing)\\b',
  '\\b(post|publish)(ing|ed)?\\s+(them|these|it|the posts?)\\s+'
    + '(for you|on your|to your)',
  '\\bpublish(ed)?\\s+to your\\b',
  '(ن|أ)(نشر|جدول|رفع)', 'ترتيب (النشر|الجدولة)', 'نتولى النشر',
  'نقوم بنشر']);

const TOPIC = alt(['\\b(price|pricing|discount|package|fee|cost|rate',
  'offer)\\b', '(سعر|أسعار|خصم|الباقة|تكلفة|رسوم|عرض)']);
const COME_BACK = alt([
  '(check|confirm|consult|speak|talk|revert)\\w*\\s+(with|to)\\s+'
    + '(the|our)\\s+(team|manager|colleagues)',
  '(come|get)\\s+back\\s+(to you\\s+)?(with|on)', 'let you know',
  '(سأراجع|سنراجع|نراجع)\\s+(الأمر\\s+)?مع',
  '(أعود|نعود|نوافيكم|أوافيكم)']);
const FIGURE = alt(['\\b\\d[\\d,.]*\\s*(%|percent|aed|dirhams?)',
  '\\b(aed|usd)\\s*\\d', '[٠-٩]+\\s*%', '\\b\\d[\\d,.]*\\s*(thousand|k\\b)',
  '[\\d٠-٩][\\d٠-٩,.]*\\s*(درهم|ألف)']);
// a price promised for later, whatever else the line says
const PROMISE = alt([
  '(send|give|tell|share)\\s+(you\\s+)?(the\\s+|a\\s+)?(price|figure|quote)'
    + '\\b[^.\\n]{0,20}\\b(later|soon|tomorrow|next)',
  'سن(رسل|عطي|خبر)[^.\\n]{0,30}(لاحق|قريب)']);
// 5ca: "no price is set yet, you see it before paying" is the true
// answer to "how much", not a hint that a discount may follow
const UNSET = alt([
  '\\b(price|pricing|fee)\\b[^.\\n]{0,30}(\\bnot\\b|n\'t\\b)[^.\\n]{0,16}'
    + '\\b(set|fixed|decided)\\b',
  '(\\bnot|n\'t)\\b[^.\\n]{0,8}\\b(set|fixed|decided)\\b[^.\\n]{0,16}'
    + '\\b(price|pricing|fee)\\b',
  '\\bno\\b[^.\\n]{0,12}\\b(price|fee)\\b[^.\\n]{0,12}'
    + '\\b(set|fixed|decided|yet)\\b',
  'لم\\s+(يتم\\s+)?(يحدد|تحديد|يتحدد)', 'لا يوجد سعر محدد', 'غير محدد',
  '(السعر|سعر)[^.\\n]{0,40}قبل[^.\\n]{0,20}(الدفع|دفع|تدفع)']);
const FREE = alt([
  '\\b(it|this( one)?|that|the (price|service|work|website|logo|design'
    + '|package|campaign))'
    + '\\s*(\'s|is|will be|would be|comes)\\s+(completely |totally )?'
    + 'free\\b',
  '(هو|هي|الباقة|الخدمة|الموقع|الشعار|السعر|العمل)\\s+مجان']);
const HARAKAT = /[\u064B-\u0652]/g;
// the two content packages are the only prices ever told (4ro, 4vf),
// and only at the figure org/prices.json holds; at 0 there is none (5ca)
// (the same file override the host takes, for a test's frozen table)
// a flat override (the checkout's test format) names no package row
const SET = (JSON.parse(readFileSync(process.env.MARKETING_PRICES_FILE
  ?? new URL('../../org/prices.json', import.meta.url), 'utf8')).items
  ?? []).filter((x) => x.price > 0 && x.id.startsWith('social-package-'))
  .map((x) => String(x.price).replace(/(?=\d{3}$)/, ',?'));
const SET_PRICES = SET.map((x) => Number(x.replace(',?', '')));
const PACKAGE_PRICE = SET.length === 0 ? /(?!)/g : new RegExp(
  `\\baed\\s*(?:${SET.join('|')})\\b|\\b(?:${SET.join('|')})`
  + '\\s*(?:aed|dirhams?)\\b', 'gi');
const PACKAGE_WORD = new RegExp('\\b(pieces?|content|package)\\b.{0,60}'
  + '\\bmonth(ly)?\\b|\\bmonth(ly)?\\b.{0,60}\\b(pieces?|content|'
  + 'package)\\b|\\bpackage\\b.{0,40}\\bpieces?\\b', 'i');

const DISCOUNT = alt(['\\b(offer|give|apply|grant)\\w*\\s+(you\\s+)?'
  + '(a\\s+|an\\s+)?(\\w+\\s+)?(discount|reduction)\\b']);

// a hedge on a price or discount hints that one may follow
const HEDGE = alt(['\\b(today|yet|at the moment|for now|currently|right now',
  'for the time being|until then)\\b',
  'what (is|may be|can be) (possible|offered|available)',
  'حاليً?ا|في الوقت الحالي|اليوم|ما (هو )?(ممكن|متاح|يمكن تقديمه)']);
const HINT_EN = '(confirm|tell|write|revert)\\w*[^.\\n]*what '
  + '(is|may be|can be) (possible|offered|available)';
const HINT = alt([HINT_EN, 'سيوافيكم[^.\\n]*ما يمكن تقديمه']);
const MONEY = alt(['\\b(discount|price|pricing|figure|fee)\\b',
  'خصم|سعر|رقم']);

const VAT = alt(['\\bVAT\\b', 'value[- ]added tax',
  'ضريبة القيمة المضافة']);
const VAT_FACT = alt(['\\bVAT\\b[^.\\n]*\\d', '\\d[^.\\n]*\\bVAT\\b',
  'tax invoice', 'VAT (rate|amount|line|number|registration|invoice)',
  'الفاتورة الضريبية', 'ضريبة القيمة المضافة[^.\\n]*[0-9٠-٩%]']);

const HOST = alt(['\\bhosting\\b', '\\bhost(s|ed)? (the|your) (site|website)',
  'استضافة']);
const HOST_OFFER = alt(['(cost|price|fee|charge|aed|quote|options?',
  'included|includes|we (can|will) host|we host|our hosting|provide',
  'offer|set up|plans?)', '(تكلفة|سعر|رسوم|خيارات|يشمله|نوفر|نقدم)']);
const NO_HOST = alt(['\\b(never|do not|don\'t|does not|cannot|no)\\b'
  + '[^.\\n]*host', 'لا\\s+(ن|ت)?(قدم|وفر|ستضيف)']);

const ROUND = '(extra|additional|further|third)\\s+(round|revision|change)s?';
const QUOTE = alt([
  '\\b(send|give|provide|prepare|share|issue)\\w*\\s+you\\s+'
    + '(a\\s+|the\\s+|an\\s+)?(quote|quotation|estimate|price)\\b',
  '\\b(we|i)\\s+(will\\s+|can\\s+|shall\\s+)?(send|give|provide|prepare'
    + '|share|issue|make)\\w*\\s+(a\\s+|the\\s+|an\\s+)?(quote|quotation'
    + '|estimate)\\b',
  `\\b${ROUND}\\b[^.\\n]*\\b(fee|cost|charge|quote|aed|paid|billed)\\b`,
  `\\b(quote|charge|fee)\\b[^.\\n]*\\b${ROUND}`,
  'عرض (سعر|أسعار)', 'رسوم إضافية', 'تكلفة إضافية', 'تسعير']);

// 4kl: "smart", not "AI" (the ui-ban `ai-word` holds the same words
// on pages): the word is allowed only in a sentence that says a
// product integrates with AI tools.
const AI = alt(['\\bAI\\b', '\\bA\\.I\\.', 'الذكاء الاصطناعي'], '');
const AI_OK = alt(['integrat', 'connect', 'plug', 'تكامل|يتكامل|ربط']);

const TRANSLIT = /م[ُ]?[بو]?[يو]ن[\s\u200c\u200d-]*ف?لو|موبين|ميوبن/;
// 4sv: the company's name alone is fine; a product of
// org/product-names.json named with it is written one way only
const NAMES = JSON.parse(readFileSync(new URL(
  '../../org/product-names.json', import.meta.url), 'utf8'));
const listOf = (xs) => `(?:${xs.join('|')})`;
const MARK = 'mubin[\\s-]*flow';
const ANY = listOf([...NAMES.products, ...NAMES.arabicForms]);
const BRAND = alt([`(?<![@/.\\w-])${MARK}(?:['’]s)?[\\s\\-–—:|]*`
  + `${ANY}(?![\\p{L}\\w-])`,
`(?<![\\p{L}\\w])${ANY}\\s+(?:by|from)\\s+${MARK}`], 'giu');
const BRAND_OK = new RegExp(`^${NAMES.brand}${NAMES.separator}`
  + `${listOf(NAMES.products)}$`, 'u');

/** Every pattern of the gate, as source and flags: the one source of the
 * TypeScript copy (tools/gen-owner-terms.mjs writes it). */
export const PATTERNS = Object.fromEntries(Object.entries({
  NEG_EN, NEG_AR, AI, AI_OK, POST, TOPIC, COME_BACK, FIGURE, DISCOUNT,
  PACKAGE_WORD, UNSET, FREE, PROMISE, HARAKAT,
  HEDGE, HINT, MONEY, VAT, VAT_FACT, HOST, HOST_OFFER, NO_HOST, QUOTE,
  TRANSLIT, BRAND, BRAND_OK,
}).map(([k, re]) => [k, { source: re.source, flags: re.flags }]));

const hit = (id, term, line) => ({ id, term, line: line.trim() });
const postFault = (l) => plain(l, POST);
const vatFault = (l) => VAT.test(l) && plain(l, VAT_FACT);
const quoteFault = (l) => plain(l, QUOTE);
const aiFault = (l) => AI.test(l) && !AI_OK.test(l);
const hostFault = (l) => HOST.test(l) && HOST_OFFER.test(l)
  && !NO_HOST.test(l);
const unset = (l) => UNSET.test(l.replace(HARAKAT, ''));
function priceFault(l) {
  const honest = unset(l);
  // beside "not set yet" no "not" before it excuses anything
  if (FREE.test(l) || PROMISE.test(l)) return true;
  if (honest ? DISCOUNT.test(l) : plain(l, DISCOUNT)) return true;
  if (HINT.test(l) || (!honest && MONEY.test(l) && HEDGE.test(l))) {
    return true;
  }
  if (!TOPIC.test(l)) return false;
  const rest = PACKAGE_WORD.test(l) ? l.replace(PACKAGE_PRICE, '') : l;
  return COME_BACK.test(l) || (honest ? FIGURE.test(rest)
    : plain(rest, FIGURE));
}

function brandFaults(l) {
  const out = [];
  if (TRANSLIT.test(l)) out.push('4pu');
  for (const m of l.matchAll(BRAND)) {
    if (!BRAND_OK.test(m[0])) out.push('4sv');
  }
  return out;
}

const PRICE_TERM = 'no figure but a set package price: none other, '
  + 'no "come back"';
const TERMS = [
  ['4gl', 'the agency does not post: never offer to post or publish',
    postFault],
  ['4qq/4qy', PRICE_TERM, priceFault],
  ['4ru', 'no VAT: no rate and no tax invoice', vatFault],
  ['4qt', 'we never host: no hosting offer or cost', hostFault],
  ['4rq', 'no quote or charge for extra rounds or changes', quoteFault],
  ['4kl', 'say "smart", never "AI", unless a product integrates AI tools',
    aiFault],
];
export const BRAND_TERM = 'the brand is written "MubinFlow - <Product>"'
  + ' in Latin';

/** The terms and the words each is refused with. */
export const TERM_TEXTS = [...TERMS.map(([id, term]) => [id, term]),
  ['4sv', BRAND_TERM], ['4pu', BRAND_TERM]];

/** The lines of a draft: each line, split again at the end of a
 * sentence, so one sentence is the offending line. */
export function linesOf(text) {
  return String(text).split(/\n+/)
    .flatMap((l) => l.split(/(?<=[.!?؟])\s+/))
    .filter((l) => l.trim().length > 0);
}

/** Every fault of a draft: { id, term, line } for each. `ids` limits
 * the terms checked (the brand terms are 4sv and 4pu). */
export function ownerTermsFaults(text, ids, theirs, mail) {
  const out = [];
  const lines = linesOf(text);
  // no promise to come back with a price said in the next sentence
  const waiting = lines.some(unset);
  const known = theirs && theirNumbers(theirs);
  for (const raw of lines) {
    // in an agent's message a sum not the client's own is ours (5ca)
    const sums = known && judgeSums(raw, known, SET_PRICES, mail);
    const line = sums && !sums.left ? sums.rest : raw;
    if (sums?.left && !priceFault(line)) {
      out.push(hit('4qq/4qy', PRICE_TERM, raw));
    }
    if (waiting && COME_BACK.test(line) && !priceFault(line)) {
      out.push(hit('4qq/4qy', PRICE_TERM, line));
    }
    for (const [id, term, f] of TERMS) {
      if (f(line)) out.push(hit(id, term, line));
    }
    for (const id of new Set(brandFaults(line))) {
      out.push(hit(id, BRAND_TERM, line));
    }
  }
  return ids ? out.filter((f) => ids.includes(f.id)) : out;
}

/** The refusal in words, or null when the draft may be shown. */
export function refusalOf(text) {
  const f = ownerTermsFaults(text);
  return f.length === 0 ? null : 'owner terms refused this draft: '
    + f.map((x) => `${x.id} (${x.term}): "${x.line}"`).join('; ');
}

// Where a text is read decides which terms bind it. A text that speaks
// for the agency to the client (a reply, a brief, a mail) keeps every
// term. A text made for the client's own public (post copy, page text)
// is the client's voice: its own prices, hosting and VAT are its own
// business, so only the brand terms bind it. The scheduling and
// campaigns services post for the client (4gl), so 4gl does not bind
// their mail.
const BRAND_IDS = ['4sv', '4pu'];
const PUBLIC = ['post-copy', 'page-text'];
const AGENCY = ['reply', 'brief', 'mail'];
const POSTS = ['scheduling', 'campaigns'];

export class OwnerTermsRefusal extends Error {
  constructor(where, faults) {
    super(`owner terms refused this ${where}: ` + faults.map((x) =>
      `${x.id} (${x.term}): "${x.line}"`).join('; '));
    this.where = where;
    this.faults = faults;
  }
}

/** The visible words of a page: tags, scripts and styles removed. */
// a title set on two lines after the name's dash is still one name
// (a product name held in two boxes is one name)
export const visibleText = (html) => unheld(html)
  .replace(/&nbsp;-<br\s*\/?>(?=\s*(?:<bdi>)?[\p{L}])/gu, ' - ')
  .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' ');

/** The faults of a client-facing text read at `where`: 'reply', 'brief',
 * 'mail' or 'mail:<service>' (agency voice), 'post-copy' or 'page-text'
 * (the client's voice). An unknown place throws. */
export function clientTextFaults(text, where, theirs = []) {
  const [kind, service] = String(where).split(':');
  if (PUBLIC.includes(kind)) {
    const t = kind === 'page-text' ? visibleText(text) : text;
    return ownerTermsFaults(t, BRAND_IDS);
  }
  if (!AGENCY.includes(kind)) throw new Error(`no such place: ${where}`);
  // what the agency writes to a client: a sum there is judged (5ca)
  const f = ownerTermsFaults(text, undefined,
    ['reply', 'brief', 'mail'].includes(kind) ? theirs : undefined,
    kind === 'mail');
  return POSTS.includes(service) ? f.filter((x) => x.id !== '4gl') : f;
}

/** The text when it keeps the owner terms; a refusal that names each
 * term and line when it does not. The one call at every exit of a
 * client-facing text (a refused text is never shown or sent). */
export function gateClientText(text, where, theirs) {
  const faults = clientTextFaults(text, where, theirs);
  if (faults.length > 0) throw new OwnerTermsRefusal(where, faults);
  return text;
}
