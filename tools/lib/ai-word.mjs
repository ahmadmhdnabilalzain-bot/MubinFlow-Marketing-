// The word "AI" in our own site's concepts (LEDGER 4yb, replacing the
// outright ban of Amendment 10): "smart" leads; "AI" appears only
// where it is accurate and in context (a sentence that says a product
// integrates with, or connects to, AI tools), and never in the
// headline idea or as the emphasis of a page. Pure.
// Arabic: "(al-)dhaka' al-istinai" and "(al-)dhaka' al-sinai", with
// the hamza, tatweel, vowel marks and no-break spaces folded away first.
const AR_FOLD = /[\u064b-\u065f\u0640\u200c\u200d]/g;
const AR_AI = '\u0630\u0643\u0627\u0621\\s+(?:\u0627\u0644)?'
  + '(?:[\u0627\u0625\u0623]?\u0635\u0637\u0646\u0627\u0639\u064a|'
  + '\u0635\u0646\u0627\u0639\u064a)';
const AI = new RegExp(`\\bAI\\b|\\bA\\.\\s?I\\.|${AR_AI}`);
const AI_LONG = /\bartificial[\s-]+intelligence\b/i;
const isAI = (line) => AI_LONG.test(line)
  || AI.test(line.replace(AR_FOLD, '').replace(/[\s\u00a0]+/g, ' '));
const CONTEXT = new RegExp('integrat|connect(?:s|ed)?\\s+(?:to|with)|'
  + 'works?\\s+with|\\u062a\\u0643\\u0627\\u0645\\u0644', 'i');

/** The fields that carry a concept's emphasis: no "AI" in them. */
export const EMPHASIS = ['headline', 'message', 'leadBelief',
  'centralIdea', 'lead', 'statement', 'theIdea'];

const text = (v) => {
  if (typeof v === 'string') return v;
  if (Array.isArray(v)) return v.map(text).join('\n');
  if (v && typeof v === 'object') return Object.values(v).map(text)
    .join('\n');
  return '';
};

/** The offences in the fields of `obj`: { field, kind, line }, where
 * kind is "emphasis" (AI in an emphasis field) or "context" (a sentence
 * that names AI without saying a product integrates with AI tools). */
export function aiOffences(obj) {
  const out = [];
  for (const [field, v] of Object.entries(obj ?? {})) {
    if (['corrections', 'distinct', 'rejectedWhy'].includes(field)) continue;
    for (const line of text(v).split(/(?<=[.;!?\u061f\u061b])\s+|\n/)) {
      if (!isAI(line)) continue;
      if (EMPHASIS.includes(field)) out.push({ field, kind: 'emphasis',
        line });
      else if (!CONTEXT.test(line)) out.push({ field, kind: 'context',
        line });
    }
  }
  return out;
}

/** The faults, worded for a concept or a direction: `at` names it. */
export const aiFaults = (obj, at, say = 'has "AI" in page copy') =>
  aiOffences(obj).map((o) => `${at}: ${o.field} ${say}`
    + (o.kind === 'emphasis' ? '; AI is never the headline idea or the '
      + 'emphasis (4yb)' : '; AI is allowed only where a sentence says a '
      + `product integrates with AI tools (4yb): "${o.line.slice(0, 60)}"`));
