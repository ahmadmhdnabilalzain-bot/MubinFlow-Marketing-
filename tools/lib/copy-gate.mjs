// A deterministic gate for a landing page's first screen (LEDGER 4qm).
// A headline must read like a leading software company's first screen:
// it says plainly what the company offers and for whom. Returns plain
// English faults; an empty list means the copy passes. Word lists are
// data in org/copy-gate.json so other categories can add their own.
import fs from 'node:fs';

const CONFIG = JSON.parse(fs.readFileSync(
  new URL('../../org/copy-gate.json', import.meta.url), 'utf8'));

const isLatin = (s) => /[a-z]/i.test(s);
/** The English part of a bilingual line ("English / Arabic"). */
export const englishOf = (s) => String(s ?? '').split(/\s+\/\s+|\n/)
  .filter(isLatin).join(' ').replace(/[\u0600-\u06ff]+/g, ' ').trim();
const tokens = (s) => englishOf(s).toLowerCase()
  .replace(/[^a-z0-9\s]+/g, ' ').split(/\s+/).filter(Boolean);
const count = (s) => tokens(s).length;

const sets = (opts) => {
  const base = CONFIG.categories[opts.category ?? 'software'] ?? {};
  const pick = (k) => new Set([...(base[k] ?? []), ...(opts[k] ?? [])]
    .map((w) => w.toLowerCase()));
  return { offer: pick('offerWords'), audience: pick('audienceWords'),
    outcome: pick('outcomeWords') };
};
const has = (set, tok) => set.has(tok) ||
  (tok.endsWith('s') && set.has(tok.slice(0, -1)));
const hits = (set, text) => tokens(text).filter((t) => has(set, t));
const phrase = (list, text) => {
  const t = ` ${tokens(text).join(' ')} `;
  return list.find((w) => t.includes(` ${w.toLowerCase()} `));
};

function headlineFaults(h, S, o, shared) {
  const f = [];
  const n = count(h);
  const brand = tokens(o.brand ?? '');
  const body = tokens(h).filter((t) => !brand.includes(t));
  const offer = body.filter((t) => has(S.offer, t));
  const ownWords = body.filter((t) => has(S.offer, t) || has(S.audience, t)
    || has(S.outcome, t));
  const [lo, hi] = shared.headlineWords;
  if (n <= 1) f.push('The headline is a single word. Say what the '
    + 'company offers and for whom.');
  else if (n < lo || n > hi) f.push(`The headline is ${n} words; keep it `
    + `between ${lo} and ${hi}.`);
  const proc = phrase(shared.processWords, h);
  if (proc && offer.length === 0) f.push(`The headline is about a `
    + `process step ("${proc}"), not what the company offers.`);
  const st = phrase([...(o.statusWords ?? []), ...shared.statusWords], h);
  if (st && offer.length === 0) {
    f.push(`The headline is a status line ("${st}"). Status belongs `
      + 'in a small tag, not the headline.');
  }
  const lang = phrase(shared.languageWords, h);
  if (lang && offer.length === 0) {
    f.push(`The headline makes the language ("${lang}") the point. `
      + 'Language support belongs below, as a detail.');
  }
  if (ownWords.length === 0 && n < shared.insideMaxWords + 1) {
    f.push('The headline only makes sense after reading the page: it '
      + 'has no word for the offer, the audience or the outcome.');
  }
  return f;
}

function sentenceFaults(label, text, o, shared) {
  const f = [];
  const t = englishOf(text);
  if (/[!！]/.test(t)) f.push(`The ${label} has an exclamation mark.`);
  if (/\bAI\b/.test(t)) f.push(`The ${label} says "AI" (house rule).`);
  const c = phrase(shared.complianceWords, t);
  if (c) f.push(`The ${label} makes a compliance or certification `
    + `claim ("${c}").`);
  return f;
}

function proofFaults(proof, shared, o) {
  if (proof === undefined || proof === null) return [];
  const t = englishOf(proof);
  if (t === '') return ['There is no proof line.'];
  const rest = tokens(t).filter((w) => !phrase(
    [...(o.statusWords ?? []), ...shared.statusWords], w));
  const concrete = /\d/.test(t) || /\b[A-Z][a-z]+/.test(t.slice(1));
  const status = phrase([...(o.statusWords ?? []),
    ...shared.statusWords], t);
  if (rest.length < 3 || (status && !/\d/.test(t))) {
    return ['The proof line is a status note, not a concrete fact '
      + '(a number, a name, a place or a result).'];
  }
  return concrete ? [] : ['The proof line names no number, name or '
    + 'result.'];
}

/** Faults in a landing first screen; [] when it reads like a leader's. */
export function firstScreenFaults(copy, opts = {}) {
  const { headline = '', lead = '', proof, buttons = [] } = copy;
  const shared = CONFIG.shared;
  const S = sets(opts);
  if (!isLatin(String(headline))) return ['The gate reads English copy; '
    + 'give it the English headline.'];
  const f = headlineFaults(headline, S, opts, shared);
  const both = `${headline} ${lead}`;
  const needOffer = hits(S.offer, both).length === 0;
  const needFor = hits(S.audience, both).length
    + hits(S.outcome, both).length === 0;
  if (needOffer) f.push('Neither the headline nor the lead names what '
    + 'the company offers (software, a platform, systems, a CRM...).');
  if (needFor) f.push('Neither the headline nor the lead says who it '
    + 'is for or what they get (businesses, companies, sectors...).');
  const [lo, hi] = shared.leadWords;
  const ln = count(lead);
  if (ln < lo || ln > hi) f.push(`The lead is ${ln} words; keep it `
    + `between ${lo} and ${hi}.`);
  f.push(...sentenceFaults('headline', headline, opts, shared),
    ...sentenceFaults('lead', lead, opts, shared),
    ...(proof ? sentenceFaults('proof line', proof, opts, shared) : []),
    ...proofFaults(proof, shared, opts));
  for (const b of buttons) f.push(...sentenceFaults(`button "${b}"`, b,
    opts, shared));
  return [...new Set(f)];
}
