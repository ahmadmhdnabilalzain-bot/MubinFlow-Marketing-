// The facts of the signed brief that the read-back page must keep
// (the lead's rule: a shorter summary never loses a signed fact). Each
// fact is found in the brief by a cue, then must appear on the English
// page and on the Arabic page by its own words. Pure, no model.

const ALL = (...r) => (t) => r.every((x) => x.test(t));

/** The facts: `when` tests the brief's text; `en` and `ar` the page. */
export const FACTS = [
  { id: 'maker', when: /QuotesDone Technologies/,
    en: ALL(/QuotesDone Technologies/), ar: ALL(/QuotesDone Technologies/) },
  { id: 'licence-line', when: /DET Dubai Trader Licence No\. ?\d+/,
    en: ALL(/DET Dubai Trader/, /\b1633275\b/, /no TRN/i),
    ar: ALL(/DET/, /\b1633275\b/, /TRN/) },
  { id: 'privacy-terms-carried', when: /Privacy and Terms[^.]*carried over/,
    en: ALL(/Privacy and Terms/, /carr(?:y|ied) over|unchanged|as they are/i),
    ar: ALL(/الخصوصية/, /الشروط/) },
  { id: 'copy-and-pictures-ours', when: /we write finished/i,
    en: ALL(/copy/i, /pictures|images/i, /placeholder/i),
    ar: ALL(/نصوص|نص/, /صور/) },
  { id: 'official-logos', when: /official logo/i,
    en: ALL(/official logo/i), ar: ALL(/شعار/) },
  { id: 'fonts-ours', when: /Fonts (?:chosen|are chosen) by us/i,
    en: ALL(/font/i), ar: ALL(/خطوط|الخطوط/) },
  { id: 'never-white', when: /never pure white/i,
    en: ALL(/white/i), ar: ALL(/أبيض/) },
  { id: 'email-form', when: /email contact form/i,
    en: ALL(/email form|form/i), ar: ALL(/نموذج/) },
  { id: 'two-languages-rtl', when: /full RTL/,
    en: ALL(/English and Arabic|Arabic/i, /RTL|right-to-left/i),
    ar: ALL(/اليمين إلى اليسار/) },
  { id: 'pages', when: /Home, Insurance Brokers, About, Contact/,
    en: ALL(/Home/, /About/, /Contact/, /Privacy/, /Terms/),
    ar: ALL(/الرئيسية/, /من نحن/, /الخصوصية/, /الشروط/) },
  { id: 'launch', when: /No fixed date/i,
    en: ALL(/no (?:fixed )?(?:launch )?date/i),
    ar: ALL(/لا (?:تاريخ|موعد)/) },
];

/** Facts an amendment adds (LEDGER 4te): found in the amendments' text. */
const SEVEN = ['Insurance Brokers', 'Projects Management', 'Legal', 'F&B',
  'Event Management', 'Facilities Management', 'Factories'];
export const ORDER_FACTS = [
  { id: 'products-list', when: /Products/,
    en: (t) => /Products/.test(t) && SEVEN.every((n) => t.includes(n)),
    ar: (t) => /المنتجات/.test(t) && SEVEN.every((n) => t.includes(n)) },
  { id: 'product-pages', when: /\(product page\)/,
    en: ALL(/(?:own|each)[^.\n]*page|product pages?/i,
      /detailed|professional/i),
    ar: ALL(/صفحة/, /مفصل|احترافي|مهني/) },
  { id: 'copy-upgrade-rule', when: /rewritten and upgraded/,
    en: ALL(/rewritten|upgraded/i, /never carried over|not carried over/i),
    ar: ALL(/إعادة|ترقية|تحسين|يُكتب|تُكتب/, /لا (?:يُنقل|تُنقل|ننقل|نقل)/) },
  { id: 'all-in-one', when: /all-in-one/,
    en: ALL(/all-in-one/i, /every (?:part|aspect)/i, /smart/i),
    ar: ALL(/شامل|متكامل|الكل في واحد/, /ذكي|ذكية/) },
  { id: 'privacy-terms-reedited', when: /re-edited/,
    en: ALL(/Privacy and Terms/, /re-?edited|legal substance/i),
    ar: ALL(/الخصوصية/, /الشروط/, /تحرير|تحرير|صياغة|جوهر/) },
];

/** What a filed source adds (LEDGER 4tf, 4tg, 4th): the page says the
 * product's status and that its facts come from its product repository
 * (never the repository's own name). */
const SOURCE = {
  'insurance-brokers': ['Insurance Brokers', 'Live'],
  'projects-management': ['Projects Management', 'Coming soon'],
  factories: ['Factories', 'Coming soon'],
};
export function sourceFacts(materials) {
  const scopes = [...new Set((materials ?? []).map((m) => m.scope))]
    .filter((x) => SOURCE[x]);
  return scopes.map((sc) => {
    const [name, status] = SOURCE[sc];
    return { id: `source-${sc}`,
      en: (t) => new RegExp(`${name}[^\\n]*${status}[^\\n]*product `
        + 'repositor', 'i').test(t),
      ar: (t) => t.includes(name) && /مستودع/.test(t) };
  });
}

/** The facts the brief (and its deliverables) carries. */
export function requiredFacts(briefText, amendmentText = '',
  materials = []) {
  const a = String(amendmentText ?? '');
  const reedit = /re-edited/.test(a);
  return [...FACTS.filter((f) => f.when.test(String(briefText ?? ''))
    && !(reedit && f.id === 'privacy-terms-carried')),
  ...ORDER_FACTS.filter((f) => f.when.test(a)), ...sourceFacts(materials)];
}

/** Each amendment `n` must be on the page by its number. */
export function amendmentCount(order) {
  return Array.isArray(order?.amendments) ? order.amendments.length : 0;
}

const CRM = /\b(?:CRM|ERP)\b/;
const BEYOND = new RegExp('beyond|not (?:just|only)|never (?:only|just)|'
  + 'more than|rather than|تتجاوز|ليس|لا فقط|أبعد', 'i');

/** LEDGER 4tm: a product is never called only a CRM or an ERP. A
 * sentence of the page that names either without saying it goes
 * beyond it is a fault. */
export function crmErpFaults(page, l = 'en') {
  return String(page ?? '').split(/(?<=[.;؛\n])/).filter((x) =>
    CRM.test(x) && !BEYOND.test(x)).map((x) => `the ${l} summary calls `
    + `a product only a CRM or ERP: "${x.trim().slice(0, 50)}" (4tm)`);
}

const AI = /\bAI\b|ذكاء اصطناعي/;
const INTEGRATES = /integrat|connect|يتكامل|تكامل|يتصل|ربط/i;

/** LEDGER 4to, 4kl: the word AI only where a sentence says a product
 * integrates with AI tools; everywhere else "smart". */
export function aiWordFaults(page, l = 'en') {
  return String(page ?? '').split(/(?<=[.;؛\n])/).filter((x) =>
    AI.test(x) && !INTEGRATES.test(x)).map((x) => `the ${l} summary uses `
    + `the word AI outside a product's AI integration: "${x.trim()
      .slice(0, 50)}" (4to)`);
}

/** Faults: a required fact missing from a page, an amendment missing,
 * a button named in English words on the Arabic page. */
export function missingFacts(summary, required, amendments = 0) {
  const out = [];
  for (const l of ['en', 'ar']) {
    const t = String(summary?.[l] ?? '');
    out.push(...crmErpFaults(t, l), ...aiWordFaults(t, l));
    for (const f of required) {
      if (!f[l](t)) out.push(`the ${l} summary drops a signed fact: ${f.id}`);
    }
    for (let n = 1; n <= amendments; n++) {
      if (!new RegExp(`(?:^|\\n|\\s)(?:Amendment ${n}|التعديل ${n}|${n}\\.)`)
        .test(t)) out.push(`the ${l} summary drops amendment ${n}`);
    }
  }
  // one language per page: no Arabic script on the English page, unless
  // inside a quoted phrase of the owner
  const plain = String(summary?.en ?? '').replace(/"[^"\n]*"|“[^”\n]*”/g,
    '');
  if (/[\u0600-\u06FF]/.test(plain)) {
    out.push('the en summary has Arabic script outside a quoted phrase '
      + '(one language per page)');
  }
  if (/\b(?:Start|Book a demo)\b/.test(String(summary?.ar ?? ''))) {
    out.push('the ar summary names a button in English (name it in Arabic)');
  }
  return out;
}
