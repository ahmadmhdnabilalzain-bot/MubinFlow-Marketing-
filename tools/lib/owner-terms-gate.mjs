// A pure check over any client-facing draft (a reply, post copy, website
// text, a brief): it refuses, naming the term and the offending line,
// when the draft breaks an owner term the tables alone did not hold.
// English and Arabic. Terms: 4gl (the agency does not post), 4qq and
// 4qy (pricing is parked), 4ru (no VAT), 4qt (we never host), 4rq (no
// quote or charge for extra rounds), 4sv and 4pu (the brand name).
// The seat runs it on every reply it drafts (tools/claude-seat.mjs).

// A pattern written as alternatives, one per string.
const alt = (parts, flags = 'i') => new RegExp(parts.join('|'), flags);

const NEG_EN = alt(['\\b(not|never|no|cannot|can\'t|won\'t|don\'t',
  'doesn\'t|without)\\b']);
const NEG_AR = /(^|\s)(و?لا|و?لن|دون|بدون|غير)(\s|$)/;
// the pattern matches, and no negation stands just before the match
function plain(l, re) {
  const m = re.exec(l);
  if (!m) return false;
  const before = l.slice(Math.max(0, m.index - 45), m.index) + m[0];
  return !(NEG_EN.test(before) || NEG_AR.test(before));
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
  '\\b(aed|usd)\\s*\\d', '[٠-٩]+\\s*%']);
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
  '\\b(send|give|provide|prepare|share|issue|make)\\w*\\s+(you\\s+)?'
    + '(a\\s+|the\\s+|an\\s+)?(quote|quotation|estimate|price)\\b',
  `\\b${ROUND}\\b[^.\\n]*\\b(fee|cost|charge|quote|aed|paid|billed)\\b`,
  `\\b(quote|charge|fee)\\b[^.\\n]*\\b${ROUND}`,
  'عرض (سعر|أسعار)', 'رسوم إضافية', 'تكلفة إضافية', 'تسعير']);

const TRANSLIT = /م[ُ]?[بو]?[يو]ن[\s\u200c\u200d-]*ف?لو|موبين|ميوبن/;
const BRAND = /mubin\s*flow(?![\w.@/-])/gi;

const hit = (id, term, line) => ({ id, term, line: line.trim() });
const postFault = (l) => plain(l, POST);
const vatFault = (l) => VAT.test(l) && plain(l, VAT_FACT);
const quoteFault = (l) => plain(l, QUOTE);
const hostFault = (l) => HOST.test(l) && HOST_OFFER.test(l)
  && !NO_HOST.test(l);
function priceFault(l) {
  if (plain(l, DISCOUNT)) return true;
  if (HINT.test(l) || (MONEY.test(l) && HEDGE.test(l))) return true;
  if (!TOPIC.test(l)) return false;
  return COME_BACK.test(l) || plain(l, FIGURE);
}

function brandFaults(l) {
  const out = [];
  if (TRANSLIT.test(l)) out.push('4pu');
  for (const m of l.matchAll(BRAND)) {
    const rest = l.slice(m.index + m[0].length);
    if (m[0] !== 'MubinFlow' || !/^ - [A-Z]/.test(rest)) out.push('4sv');
  }
  return out;
}

const TERMS = [
  ['4gl', 'the agency does not post: never offer to post or publish',
    postFault],
  ['4qq/4qy', 'pricing is parked: no figure, no "come back" on a price',
    priceFault],
  ['4ru', 'no VAT: no rate and no tax invoice', vatFault],
  ['4qt', 'we never host: no hosting offer or cost', hostFault],
  ['4rq', 'no quote or charge for extra rounds or changes', quoteFault],
];
const BRAND_TERM = 'the brand is written "MubinFlow - <Product>" in Latin';

/** The lines of a draft: each line, split again at the end of a
 * sentence, so one sentence is the offending line. */
export function linesOf(text) {
  return String(text).split(/\n+/)
    .flatMap((l) => l.split(/(?<=[.!?؟])\s+/))
    .filter((l) => l.trim().length > 0);
}

/** Every fault of a draft: { id, term, line } for each. */
export function ownerTermsFaults(text) {
  const out = [];
  for (const line of linesOf(text)) {
    for (const [id, term, f] of TERMS) {
      if (f(line)) out.push(hit(id, term, line));
    }
    for (const id of new Set(brandFaults(line))) {
      out.push(hit(id, BRAND_TERM, line));
    }
  }
  return out;
}

/** The refusal in words, or null when the draft may be shown. */
export function refusalOf(text) {
  const f = ownerTermsFaults(text);
  return f.length === 0 ? null : 'owner terms refused this draft: '
    + f.map((x) => `${x.id} (${x.term}): "${x.line}"`).join('; ');
}
