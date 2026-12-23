// Our own Arabic rules (LEDGER 4vi, 4fq, 4pu): plain patterns and word
// lists run on one line of client Arabic. UAE only: another country's
// spoken words are a fault, and so is the Gulf spoken register in text
// that must be Modern Standard Arabic. No text leaves the machine.
//   rulesFor(text) -> [{ rule, excerpt, message, fix? }]

export const AR = '\\u0621-\\u064A\\u0671-\\u06D3';
const AR_RE = new RegExp(`[${AR}]`, 'u');
export const hasArabic = (t) => AR_RE.test(t);

// Words of a spoken variety that is not the UAE's. None is a Modern
// Standard Arabic word. Ambiguous words (راح، مرة، زين، حق، كذا) are
// left out: a word list that cries wolf is dropped.
export const OTHER_COUNTRY = {
  egypt: ['دلوقتي', 'ازاي', 'إزاي', 'عشان', 'علشان', 'كده', 'ايه',
    'إيه', 'مش', 'عايز', 'عايزة', 'دلوقت', 'بتاع', 'بتاعت'],
  levant: ['شو', 'هلأ', 'هسا', 'بدي', 'بدك', 'كتير', 'هيك', 'ليش',
    'هلق', 'بعدين', 'منيح', 'شوي', 'هاد', 'هاي'],
  iraq: ['شنو', 'ماكو', 'اكو', 'شلون', 'هسه', 'چا', 'خوش'],
  maghreb: ['بزاف', 'واش', 'ديال', 'دابا', 'غادي', 'فين', 'علاش'],
  kuwait_saudi: ['وش', 'ايش', 'إيش', 'ابغى', 'أبغى', 'ابغي', 'أبغي',
    'الحين', 'هالحين', 'دحين', 'يبي', 'تبي', 'نبي'],
};
// The Gulf spoken register, found in Emirati speech too: not wrong in
// speech, wrong in formal copy.
export const SPOKEN_GULF = ['جذي', 'ابا', 'مب', 'مو', 'وين', 'ياخذ',
  'تسوي', 'اسوي', 'أسوي', 'يسوي', 'نسوي', 'اشوف', 'أشوف', 'تشوف',
  'نشوف', 'يشوف', 'شلونك', 'هالحين'];

// A brand is kept in Latin letters (4pu): a platform or provider name
// spelt in Arabic letters is a fault. Our own name has one agreed
// Arabic form, «مبين فلو» (4du), so it stands; any other Arabic spelling
// of it is a fault.
export const BRAND_ARABIC = ['موبينفلو', 'موبين فلو', 'مبينفلو',
  'موبن فلو', 'موبينفلاو'];
export const PROVIDER_ARABIC = ['فيرسل', 'كلاودفلير', 'نيتليفاي',
  'جيت هاب', 'جيتهاب', 'جودادي', 'نيمشيب', 'هوستنجر', 'سكوير سبيس',
  'ووردبريس', 'ستريب', 'واتساب', 'فيسبوك', 'إنستغرام', 'انستغرام',
  'إنستجرام', 'انستقرام', 'يوتيوب', 'جوجل', 'غوغل', 'لينكدإن',
  'لينكد إن', 'سناب شات', 'بينترست', 'تيك توك', 'تويتر', 'ويندوز',
  'ماك'];

const DIAC = /[\u064B-\u0652\u0670\u0640]/gu;
export const bare = (w) => w.replace(DIAC, '');
const TOKEN = new RegExp(`[${AR}\\u064B-\\u0652\\u0670\\u0640]+`, 'gu');

// What a provider's own words (a «screen label», `code`, {placeholder})
// is: not ours to correct, so the rules read a copy with each blanked
// to underscores.
export const mask = (t) => t
  .replace(/«[^»]*»/gu, (q) => '_'.repeat(q.length))
  .replace(/`[^`]*`/gu, (q) => '_'.repeat(q.length))
  .replace(/\{[^}]*\}/gu, (q) => '_'.repeat(q.length));

const hit = (rule, excerpt, message, fix) => ({ rule, excerpt, message,
  ...(fix ? { fix } : {}) });

const BEFORE = `(?<=[${AR}\\u064B-\\u0652][\\s]{0,1})`;
const PUNCT = [
  [new RegExp(`${BEFORE},`, 'gu'), 'latin-comma',
    'Latin comma in Arabic text', '،'],
  [new RegExp(`${BEFORE};`, 'gu'), 'latin-semicolon',
    'Latin semicolon in Arabic text', '؛'],
  [new RegExp(`${BEFORE}\\?`, 'gu'), 'latin-question',
    'Latin question mark in Arabic text', '؟'],
];

function punctuation(text) {
  const out = PUNCT.flatMap(([re, rule, why, fix]) =>
    [...text.matchAll(re)].map((m) => hit(rule, m[0], why, fix)));
  for (const m of text.matchAll(/"([^"]*)"/gu)) {
    if (hasArabic(m[1])) out.push(hit('straight-quotes', m[0],
      'straight quotes round Arabic: use « »', `«${m[1]}»`));
  }
  for (const m of text.matchAll(/[ \t]+([،؛؟!]|[.:](?=\s|$))/gu)) {
    out.push(hit('space-before-mark', m[0], 'space before a mark',
      m[1]));
  }
  for (const m of text.matchAll(/([،؛؟])(?=\p{L})/gu)) {
    out.push(hit('no-space-after-mark', text.slice(m.index, m.index + 2),
      'no space after the mark'));
  }
  return out;
}

function spacing(text) {
  const out = [];
  for (const m of text.matchAll(/\S {2,}\S/gu)) {
    if (hasArabic(m[0])) out.push(hit('double-space', m[0],
      'two spaces in a row'));
  }
  const toks = text.split(/\s+/u).filter(Boolean);
  toks.forEach((w, i) => {
    const a = bare(w);
    // A distributive pair (بنداً بنداً, خطوة خطوة) is Arabic, not a slip.
    if (i > 0 && a === bare(toks[i - 1]) && /^[\u0621-\u064A]+$/u.test(a)
      && a.length > 1 && !/[\u064B]|خطوة/u.test(w)) {
      out.push(hit('repeated-word', `${toks[i - 1]} ${w}`,
        'the same word twice in a row', w));
    }
  });
  for (const m of text.matchAll(/[،؛؟!]{2,}|\.{4,}/gu)) {
    out.push(hit('repeated-mark', m[0], 'marks repeated'));
  }
  return out;
}

// Latin glued to Arabic with no space, but for the one-letter
// prefixes (و ب ل ك ف) that attach to a name.
function mixedScript(text) {
  const out = [];
  const glue = new RegExp(`([${AR}]+)([A-Za-z0-9])|([A-Za-z0-9])([${AR}]+)`,
    'gu');
  for (const m of text.matchAll(glue)) {
    const ar = m[1] ?? m[4];
    if (m[1] && /^[\u0648\u0628\u0644\u0643\u0641]$/u.test(ar)) continue;
    if (m[4] && /\d/u.test(m[3])) continue;
    out.push(hit('glued-script', m[0], 'Arabic and Latin letters joined '
      + 'with no space'));
  }
  for (const m of text.matchAll(/[\u202A-\u202E\u2066-\u2069]/gu)) {
    out.push(hit('bidi-control', `U+${m[0].codePointAt(0).toString(16)}`,
      'a hidden direction control in client text'));
  }
  return out;
}

function digits(text) {
  const out = [];
  const eastern = /[\u0660-\u0669]/u.test(text);
  if (eastern && /[0-9]/u.test(text)) {
    out.push(hit('mixed-digits', text.match(/[0-9]+/u)[0],
      'Arabic-Indic and Latin digits in one line'));
  }
  for (const m of text.matchAll(/[\u06F0-\u06F9]+/gu)) {
    out.push(hit('persian-digits', m[0],
      'Persian digits (not UAE Arabic)'));
  }
  return out;
}

function words(text) {
  const out = [];
  const other = new Map(Object.entries(OTHER_COUNTRY).flatMap(
    ([c, ws]) => ws.map((w) => [bare(w), c])));
  const gulf = new Set(SPOKEN_GULF.map(bare));
  for (const w of text.match(TOKEN) ?? []) {
    const k = bare(w);
    const stem = k.replace(/^[وف]/u, '');
    const c = other.get(k) ?? other.get(stem);
    if (c) out.push(hit('other-country-word', w,
      `a ${c} spoken word, not UAE Modern Standard Arabic`));
    else if (gulf.has(k) || gulf.has(stem)) out.push(hit('spoken-word', w,
      'a spoken-Arabic word, not Modern Standard Arabic'));
  }
  return out;
}

function brand(text) {
  const flat = text.replace(DIAC, '').replace(/\s+/gu, ' ');
  return [...BRAND_ARABIC, ...PROVIDER_ARABIC].filter((b) => new RegExp(
    `(?<![${AR}])[وفبلك]?${b.replace(DIAC, '')}(?![${AR}])`, 'u')
    .test(flat)).map((b) => hit('brand-in-arabic', b,
    'a brand or provider name is kept in Latin letters, not spelt in '
    + 'Arabic'));
}

/** Every finding of our rules on one line of text. */
export function rulesFor(text) {
  const m = mask(text);
  if (!hasArabic(m)) return [];
  return [...punctuation(m), ...spacing(m), ...mixedScript(m),
    ...digits(m), ...words(m), ...brand(m)];
}
