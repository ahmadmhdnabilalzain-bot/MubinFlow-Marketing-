// The rules website copy must hold, as code (W-SITE-DOCS): every fault
// of a piece of copy at once. Reuses the owner-term gate; adds the site
// rules: facts only, live products only, no price, never CRM or ERP,
// smart before AI, no compliance claim, UAE only, no invented figures.
import { makerCredits, withoutCredits } from './maker-credit.mjs';
import { brandFaults } from './brand-rules.mjs';
import { BRAND_TERM, ownerTermsFaults } from './owner-terms-gate.mjs';
import { promiseFaults } from './site-promises.mjs';
import { filedTexts } from './site-filed.mjs';
import { peopleWordsIn } from './site-people-words.mjs';

// the flow runs in plain node too, which loads the package's sources
// only once this hook is in place
await import('./ts-load.mjs');
const { marketingClientWordIn } = await import(
  '../../packages/contract/src/marketing-hidden-names.ts');

const RULES = [
  ['a price', /\b(?:AED|dhs?|dirhams?)\s?\d|\bpric(?:e|es|ing)\b/i],
  ['CRM or ERP', /\b(?:CRM|ERP)\b/i],
  ['CRM or ERP', /إدارة علاقات العملاء|تخطيط موارد ال(?:مؤسس|منش)/],
  ['a numeric date; name the month', /\b\d{1,2}[/]\d{1,2}[/]\d{2,4}\b/],
  ['a later product', /coming[- ]soon|\broadmap\b|launching soon/i],
  ['a compliance claim',
    /\bcompli(?:ant|ance)\b|\bcertifi\w+|\bregulator\w*|\bISO\s?\d/i],
  ['a country other than the UAE', new RegExp('\\b(?:Saudi|KSA|Qatar'
    + '|Oman|Kuwait|Bahrain|Egypt|Jordan|GCC|MENA|Middle East)\\b', 'i')],
  ['a testimonial', /\btestimonial|\b(?:clients?|customers?) (?:say|said)/i],
  // the same rules in Arabic (MSA)
  ['a price', new RegExp('\\d\\s*(?:درهم|دراهم)|(?:درهم|AED)\\s*\\d'
    + '|سعر|أسعار')],
  ['a later product', /قريبًا|قريباً|قريبا(?![\u0621-\u064A])/],
  ['a compliance claim', new RegExp('امتثال|ممتثل|معتمد(?:ة|ون|ين)? من'
    + '|شهادة (?:اعتماد|الأيزو|ISO)|حاصل(?:ة|ون)? على (?:شهادة|اعتماد)'
    + '|(?:الجهات|الهيئة) التنظيمية|متوافق(?:ة)? مع (?:اللوائح|القوانين'
    + '|الأنظمة)')],
  ['a country other than the UAE', new RegExp('(?<![\\u0621-\\u064A])'
    + '[وبل]?(?:السعودية|قطر|الكويت|البحرين|مصر|الأردن|الشرق الأوسط'
    + '|دول الخليج)(?![\\u0621-\\u064A])')],
];
/** Our order rules are never page words. */
const ORDER_RULES = [['an order rule of ours', new RegExp('\\brounds? of '
  + '(changes?|revisions?|edits?)\\b|\\bwithin (\\d+|one|two|three|seven)'
  + ' (working )?(days?|hours?)\\b|جول(ة|تان|تين|ات) (من )?(ال)?تعديل', 'i')]];
const AI = /\bAI\b|artificial intelligence|الذكاء الاصطناعي/gi;

/** Arabic-Indic and Persian digits read as the western ones. */
const western = (t) => String(t).replace(/[\u0660-\u0669\u06F0-\u06F9]/g,
  (d) => String(d.charCodeAt(0) % 16));
const numbers = (t) => western(t).match(/\d+(?:[.,]\d+)*/g) ?? [];

/** Insurers' price quotes, a listed feature of a product: not a price of
 * ours ("our quotes" keeps its suffix and stays refused). One quote is
 * the term the Arabic seats are told to use. */
const QUOTES = /عرو?ض (ال)?(أسعار|سعر)(?![\u0621-\u064A])/g;

/** An owner term with the sentence that broke it: a writer told only the
 * rule cannot find the place, and repairs blind. */
const toldTerm = (f) => `${f.term}: "${f.line}"${
  f.term === BRAND_TERM
    ? '; name the full product there, or say "we" or "our products"' : ''}`;

/** `parts`: { field: text }. `facts`: the fact sheet. */
export function copyFaults(parts, facts) {
  const known = new Set(numbers(JSON.stringify(facts)));
  const out = [];
  let ai = 0;
  let aiIn = null;
  for (const [field, raw] of Object.entries(parts)) {
    // the licence and the client's filed lines are not ours to judge
    const text = [facts.licence, ...filedTexts(facts)].filter(Boolean)
      .reduce((t, own) => t.replaceAll(western(own), ''), western(raw ?? ''));
    const priced = facts.quotes ? text.replace(QUOTES, 'العروض') : text;
    for (const [what, re] of [...RULES, ...ORDER_RULES]) {
      const m = re.exec(what === 'a price' ? priced : text);
      if (m) out.push({ field, fault: `${what} ("${m[0]}")` });
    }
    // the check of the finished document, asked while a line is written
    const hidden = marketingClientWordIn(text);
    if (hidden) out.push({ field, fault: `how the work is made ("${hidden
      }"): never a model, a tool or an agent; say what it does` });
    for (const fault of facts.ownBrand ? brandFaults(text) : []) {
      out.push({ field, fault });
    }
    const people = peopleWordsIn(text);
    if (people) out.push({ field, fault: `"${people}" reads as human `
      + 'experts: our smart system does this work' });
    for (const [what, m] of promiseFaults(text, facts)) {
      out.push({ field, fault: `${what} ("${m}")` });
    }
    for (const n of numbers(text)) {
      if (!known.has(n)) out.push({ field,
        fault: `the figure ${n} is not in the signed facts` });
    }
    for (const p of facts.notLive ?? []) {
      if (text.includes(p)) out.push({ field,
        fault: `"${p}" is not a live product` });
    }
    const hits = text.match(AI)?.length ?? 0;
    ai += hits;
    // the repair names the field to answer: English, else where it is
    if (hits && aiIn !== 'english') aiIn = field;
    if (hits && /heading|title|cta/i.test(field)) out.push({ field,
      fault: 'AI leads here; "smart" leads, AI is mentioned in place' });
    // 4kl (never "AI") is held by the AI rule below instead (4to)
    const credits = makerCredits(facts.footer?.lines);
    out.push(...ownerTermsFaults(withoutCredits(text, credits))
      .filter((f) => f.id !== '4kl' && !(f.id === '4rq' && facts.quotes
        && ownerTermsFaults(priced, ['4rq']).length === 0))
      .map((f) => ({ field, fault: toldTerm(f) })));
  }
  return out;
}

export const faultLines = (faults) => faults
  .map((f) => `${f.field}: ${f.fault}`);
