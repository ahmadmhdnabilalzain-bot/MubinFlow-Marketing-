// LEDGER 4rb: every order's vision is big and ambitious, whatever the
// client's size. A read, brief, concept or headline never frames the
// client or the work as small, modest, limited or basic, and never
// lowers the bar. Buyer size is a fact about the audience (allowed in
// the buyer field); size changes scope, never quality. Guardrails are
// checks run after writing, not the creative brief. Pure: no model.

/** The rule, as the writers are given it. */
export const AMBITION_NOTE = 'Ambition rule (owner, LEDGER 4rb): the '
  + 'vision is always big and ambitious, whatever the client\'s size. '
  + 'Every client gets the best thing, at the same top-tier standard. '
  + 'Buyer size is a fact about the audience, never the client\'s '
  + 'ambition or the quality bar. Never call the client or the work '
  + 'small, modest, simple, basic, limited or a starter; size changes '
  + 'scope, never quality. Write from the Ambition first; honesty and '
  + 'approval lines are checks run after writing, not the brief, and '
  + 'never the headline.';

const NOUNS = 'systems?|sites?|websites?|platforms?|tools?|products?|'
  + 'brands?|compan(?:y|ies)|businesses|business|agency|teams?|firms?|'
  + 'startups?|clients?|apps?|studio|operations?|shops?|pages?|'
  + 'offers?|offerings?|solutions?|suites?|packages?|vision|work|design';
const SIZE = 'small|tiny|little|simple|basic|modest|humble|limited|'
  + 'lightweight|starter|entry-level|budget|cheap|low-cost';
const SIZED = new RegExp(`\\b(?:${SIZE})(?:[ ,]+(?:and |or )?(?:${SIZE})`
  + `)*[ ,]+(?:[\\w-]+ ){0,2}(?:${NOUNS})\\b`, 'gi');
// a part of a page is small by design: "the mark is a small dot"
const PARTS = 'dots?|marks?|labels?|icons?|gaps?|lines?|rules?|corners?|'
  + 'radius|captions?|text|type|letters?|caps|screens?|buttons?|badges?|'
  + 'arrows?|shadows?|motions?|movements?|steps?|chips?|tags?|figures?';
const IS_SMALL = new RegExp('\\b(?:is|are|as|being|be|was)\\s+(?:just\\s+|'
  // "limited to the brief's facts" sets a bound, it lowers nothing
  + `only\\s+)?(?:an?\\s+)?(?!limited to\\b)(?:${SIZE})\\b`, 'gi');
// the exemption: a part's name follows (not as the start of a compound)
// and the subject is itself a part, never the client or its work
const PART_AFTER = new RegExp(
  `^\\s+(?:[\\w-]+\\s+)?(?:${PARTS})(?![\\w-])`, 'i');
const PART_SUBJECT = new RegExp('^[\\s>*_#"\'`-]*(?:(?:the|a|an|each|every|'
  + 'its|one|this|that|our|and|but|so)\\s+)*(?:[\\w\'’-]+[*_]*\\s+){0,2}?'
  + `(?:${PARTS})(?![\\w-])[*_"'\`]*(?:\\s+(?:on|in|at|of|beside|under|`
  + 'over|above|below|by|next to)\\s.*)?\\s*$', 'i');
const JUST_A = /\b(?:just|only|merely|simply) an? [\w-]+/gi;
const LOWERS = [/good enough/i, /does(?:n't| not) (?:need|deserve)/i,
  /\b(?:no|not|n't) need (?:a |any |for )?(?:premium|top|high|pro)/i,
  /affordable for small/i, /keep(?:ing)? it (?:simple|modest|basic)/i,
  /scaled[- ]down/i, /\blite version\b/i, /\bquick and dirty\b/i,
  /for (?:a )?small (?:business|compan|firm)\w* that (?:cannot|can't)/i,
  /modest ambitions?/i, /lower(?:ed|ing)? (?:the )?(?:bar|standard)/i,
  /(?:bare|basic) (?:minimum|essentials)/i,
  /\bstarter (?:site|package|kit)\b/i];
const AR_SIZE = 'صغير(?:ة|ا|ين)?|متواضع(?:ة)?|بسيط(?:ة)?|محدود(?:ة)?|'
  + 'أساسي(?:ة)?|مبتدئ(?:ين)?|رخيص(?:ة)?|ضعيف(?:ة)?';
const AR_NOUN = 'نظام|موقع|منصة|شركة|عميل|مشروع|منتج|خدمة|تصميم|رؤية|'
  + 'عمل|علامة|حل';
const AR_SIZED = new RegExp(`(?:${AR_NOUN})\\s+(?:${AR_SIZE})`, 'g');
const AR_JUST = /مجرد\s+\S+/g;
// "you do not need to ask for a demo" tells the reader of a step, as in
// English; "you do not need an advanced design" still lowers the bar
const AR_LOWERS = [/لا (?:يحتاج|تحتاج(?!ون)|يستحق|تستحق)/, /يكفي/,
  /لا تحتاجون (?:\S+ ){0,3}(?:متقدم|فاخر|احترافي|متميز|مميز|راق)/,
  /مستوى (?:أقل|متدن)/, /نسخة (?:مصغرة|مخفضة)/];
// a cue just before a size word that makes it a fact about the buyers
const AUDIENCE = new RegExp('\\b(?:of|for|to|serving|among|sells? to|'
  + 'sold to|selling to|aimed at|owners?|managers?|buyers?)\\s+'
  + '(?:an?\\s+|the\\s+)?$', 'i');
// a cue just before a size word that denies it ("never read as a ...",
// the owner's own words forbidding the small frame)
const NEGATED = new RegExp("\\b(?:never|not|no|nor|neither|without|"
  + "free of|isn't|aren't|'t)\\s+(?:\\w+\\s+){0,2}$", 'i');
const AR_AUDIENCE = /(?:أصحاب|مالكي|مديري|مالك|لـ?|إلى)\s*(?:ال)?$/;
const AUDIENCE_LINE = new RegExp('^\\s*(?:\\d+\\.\\s*)?(?:to whom|'
  + 'buyer|audience|who buys|the buyer)\\b', 'i');

const NEXT = /\n\s*\n(?=[ \t#*]*(?:\d+\.\s*)?[A-Z][^\n]{0,60}:|S1\b)/;

/** The first section named Ambition: heading or label, and its words. */
export function ambitionOf(text) {
  const t = String(text ?? '');
  const m = /^[ \t#*]*(?:\d+\.\s*)?ambition\b[ \t]*[:.\-–—]?[*]*[ \t]*/im
    .exec(t);
  if (!m) return '';
  const rest = t.slice(m.index + m[0].length);
  const end = rest.search(NEXT);
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}

function hitsOf(re, line, cue, exempt = () => false) {
  const out = [];
  for (const m of line.matchAll(re)) {
    if (!cue.test(line.slice(Math.max(0, m.index - 40), m.index))
      && !exempt(line, m)) {
      out.push(m[0]);
    }
  }
  return out;
}

/** "X is a small Y" where X and Y are both parts of a page. */
function aboutAPart(line, m) {
  const subject = line.slice(0, m.index).split(/[.,;:!?()—–]/).at(-1);
  return PART_AFTER.test(line.slice(m.index + m[0].length))
    && PART_SUBJECT.test(subject);
}

/** The words around a refused phrase, to name the sentence (the run
 * log shows what to reword); never more than 160 characters. */
export function around(line, phrase) {
  const at = Math.max(0, line.indexOf(phrase));
  return line.slice(Math.max(0, at - 70), at + phrase.length + 70)
    .replace(/\s+/g, ' ').trim();
}

/** The phrases of one stretch of text that may frame the client or the
 * work as small or lower the bar, each with its line. A hit is a note to
 * the rule read, which judges it by meaning (5br). Audience lines exempt
 * the size words (not the lowered bar). */
export function sizeHits(text) {
  const out = [];
  for (const line of String(text ?? '').split('\n')) {
    const audience = AUDIENCE_LINE.test(line);
    const found = audience ? [] : [
      ...hitsOf(SIZED, line, AUDIENCE),
      ...hitsOf(IS_SMALL, line, NEGATED, aboutAPart),
      ...hitsOf(JUST_A, line, /$^/),
      ...hitsOf(AR_SIZED, line, AR_AUDIENCE),
      ...hitsOf(AR_JUST, line, /$^/)];
    for (const re of [...LOWERS, ...AR_LOWERS]) {
      const m = re.exec(line);
      if (m) found.push(m[0]);
    }
    for (const f of new Set(found)) out.push({ word: f.trim(), line });
  }
  return out;
}

/** The same as faults, for the card road's gate. `where` names it. */
export const sizeFaults = (text, where = 'the text') => sizeHits(text)
  .map(({ word, line }) => `ambition: ${where} frames the client or the `
    + `work as small or lowers the bar ("${word}"); the vision is big `
    + 'for every client, size changes scope never quality (4rb); the '
    + `sentence: "${around(line, word)}"`);

const GUARD = new RegExp('\\b(?:approv\\w*|honest\\w*|plainly|live means|'
  + 'coming soon|not live|see (?:what|the|its)\\b[^.]*\\bcost|'
  + 'what (?:it )?cost|cost line|transparen\\w*|nothing (?:more|implies)'
  + '|no promised|in control)\\b', 'i');

/** True when a line is a process or guardrail line, not a vision. */
export const isGuardrailLine = (s) => GUARD.test(String(s ?? ''));

const BIG = /\b(?:lead|leading|best|world|region|become|largest|define)/i;

/** Lines of a read's "must make true" list that look like guardrails,
 * when they are most of it: a note to the rule read (5br). */
export function guardrailHits(text) {
  const t = String(text ?? '');
  const a = ambitionOf(t);
  const sts = t.split('\n').filter((l) => /^\s*S\d\b/.test(l));
  const g = sts.filter(isGuardrailLine);
  const out = a && isGuardrailLine(a) && !BIG.test(a) ? [a] : [];
  return sts.length >= 3 && g.length * 2 > sts.length ? [...out, ...g] : out;
}

/** Faults of a business read: the Ambition section must be there. What
 * its words say is the rule read's to judge (5br). */
export function readAmbitionFaults(text) {
  return ambitionOf(text) ? [] : ['ambition: the read has no Ambition '
    + 'section (write it first: the biggest credible picture of what this '
    + 'client is and could become, in the client\'s own words where '
    + 'given) (4rb)'];
}

const TEXT_FIELDS = ['headline', 'centralIdea', 'message', 'leadBelief',
  'statement', 'shows'];

/** Word detector over a concept set, no longer a gate (5br):
 * no concept frames the client as small, and the approved headlines
 * are not mostly process or guardrail lines. */
export function conceptAmbitionFaults(body) {
  const all = Array.isArray(body?.landingConcepts) ? body.landingConcepts
    : [];
  const out = [];
  for (const c of all) {
    for (const k of TEXT_FIELDS) {
      if (typeof c?.[k] === 'string') {
        out.push(...sizeFaults(c[k], `concept ${c.id ?? '?'} ${k}`));
      }
    }
  }
  const live = all.filter((c) => c?.status === 'approved');
  const heads = (live.length ? live : all).map((c) => String(c?.headline
    ?? ''));
  const g = heads.filter(isGuardrailLine).length;
  if (heads.length >= 3 && g * 5 >= heads.length * 2) {
    out.push(`ambition: ${g} of ${heads.length} headlines are process or `
      + 'guardrail lines (approve, cost, honest about what is live); a '
      + 'headline states the vision, checks come after (4rb)');
  }
  return [...new Set(out)];
}

/** Faults of a headline or short copy line on its own. */
export const copyAmbitionFaults = (text) => sizeFaults(text, 'the copy');
