// What a piece may claim (LEDGER 4zd), checked by code in both
// languages: every figure must stand in a filed fact, and a claim to be
// the best, the first or the only needs a filed proof. Our own drafted
// lines are no fact and no proof.

import { SPOKEN } from './social-script-words.mjs';

/** A line we drafted ourselves: marked `drafted`, or by its source. */
export const isDrafted = (x) => x?.drafted === true
  || /^(our draft|drafted by us)/i.test(x?.source ?? '');
const say = (x) => (typeof x === 'string' ? [x] : x?.say && !isDrafted(x)
  ? [x.say] : []);
const all = (v) => [v ?? []].flat().flatMap(say);

/** Every line the client, the owner or a filed fact said. */
export function filedLines(p, brief = {}) {
  const facts = Object.values(brief.facts ?? {}).flat();
  return [brief.business, brief.sector, brief.offer,
    ...all(facts), ...all(brief.clientFacts), ...all(p?.buyer),
    ...['today', 'cost', 'difference', 'proof', 'access']
      .flatMap((k) => all(p?.[k]))].filter(Boolean).map(String);
}

const proofLines = (p, brief = {}) => [...all(p?.proof),
  ...all(brief.facts?.proof),
  ...all((brief.clientFacts ?? []).filter((f) => f.about === 'proof'))];

const western = (t) => String(t).replace(/[٠-٩]/g,
  (d) => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g,
  (d) => d.charCodeAt(0) - 0x6f0).replace(/(\d)[,٬](?=\d{3})/g, '$1');
const BIG = new RegExp('\\b(hundred|thousand|million|dozen)s?\\b|'
  + '(مئة|مائة|مئات|ألف|آلاف|مليون|ملايين)', 'giu');
// a list number at the start of a line is no figure: matches "1. Call"
const NUMBERING = /(^|\n)[ \t]*\d[.)][ \t]/g;
const figuresIn = (t) => {
  const s = western(t).replace(NUMBERING, '$1');
  return [...(s.match(/\d+(?:[.٫]\d+)?/g) ?? []),
    ...(s.match(BIG) ?? []).map((x) => x.toLowerCase().replace(/s$/, ''))];
};

const EN = ['the (only|best)\\b', 'the first\\b[^.!?\\n]{0,30}\\b(in|to)\\b',
  '(number one|no\\.? ?1\\b|#1\\b)', '\\bbest in\\b',
  'the (leading|cheapest|fastest|largest|biggest|safest|finest|oldest)\\b',
  'the most (trusted|loved|advanced|popular|reliable|chosen)\\b',
  "(uae|dubai|sharjah|ajman|abu dhabi|al ain)('|’)s (best|first|only|"
  + 'leading|finest|favourite|\\w+est)\\b',
  '\\b(unbeatable|unrivalled|unmatched|second to none)\\b',
  '\\bleading (provider|company|choice|brand|supplier)\\b',
  '\\bonly (one )?(in|that|who)\\b[^.!?\\n]{0,20}\\b(town|city|uae|dubai|'
  + 'sharjah|ajman)\\b'];
const AR = '(?<![\\p{L}])[وفبك]?';
const ARABIC = [`${AR}(ال|لل)(وحيد|وحيدة|أفضل|افضل|أسرع|أرخص|أكبر|أقوى|`
  + 'أجود|أشهر|رائد|رائدة)(?![\\p{L}])',
`${AR}(أفضل|أول|اول) \\p{L}+ (في|من نوع)`, `${AR}(الأول|الأولى) (في|من نوع)`,
  'رقم ?(1|١|واحد)(?![\\p{L}\\d])'];
const SUPERLATIVES = [...EN, ...ARABIC]
  .map((x) => new RegExp(x, 'iu'));

const squash = (t) => western(t).toLowerCase()
  .replace(/[^\p{L}\p{N}#]+/gu, ' ').trim();

/** Why this text claims what nothing on file holds. */
export function textClaims(text, p, brief) {
  const filed = new Set(filedLines(p, brief).flatMap(figuresIn));
  // the current years are dates, not claims
  const figures = figuresIn(text).filter((x) => !filed.has(x)
    && !/^202[6-9]$/.test(x));
  const proof = squash(proofLines(p, brief).join(' . '));
  // the client's own trade name is its name, not a claim
  const bare = brief?.business
    ? String(text).split(brief.business).join(' ') : String(text);
  const tops = SUPERLATIVES.map((re) => re.exec(bare)?.[0])
    .filter((x) => x && !proof.includes(squash(x)));
  return [...[...new Set(figures)].map((x) => `the figure "${x}" is in no `
    + 'filed fact: write it without the figure'),
  ...tops.map((x) => `"${x.trim()}" is a claim no filed proof holds: show `
    + 'the strength by what really changes instead')];
}

// a colour, a file or an id is no word a reader meets
const CODE = /^(#[0-9a-f]{3,8}|[a-z0-9]+([-_./][a-z0-9]+)+)$/i;
// the briefs of pictures are not words; refused things are cut from them
const SEEN = ['picture', 'screen'];

/** The piece with every sentence `bad(sentence)` names taken out; a text
 * left with nothing is empty, never the offending words again. */
export function withoutSentences(w, bad, { pictures = false } = {}) {
  const clean = (text) => (CODE.test(text) ? text
    : text.split(/(?<=[.!?؟\n])/).filter((s) => !bad(s)).join('').trim());
  // `only`: in a script, the words it says; ids and notes are left
  const walk = (v, key, only) => {
    if (SEEN.includes(key) && !pictures) return v;
    if (typeof v === 'string') return !only || pictures
      || only.includes(key) ? clean(v) : v;
    if (Array.isArray(v)) return v.map((x) => walk(x, key, only));
    if (!v || typeof v !== 'object') return v;
    return Object.fromEntries(Object.entries(v)
      .map(([k, x]) => [k, walk(x, k, only)]));
  };
  const out = { ...w };
  for (const k of ['caption', ...pictures ? ['picture'] : []]) {
    if (w[k]) out[k] = walk(w[k], k);
  }
  if (w.adScript) out.adScript = walk(w.adScript, 'adScript', SPOKEN);
  if (w.design) out.design = { ...w.design,
    ...(w.design.copy ? { copy: walk(w.design.copy) } : {}),
    ...(w.design.slides ? { slides: walk(w.design.slides) } : {}) };
  if (w.motion) out.motion = { ...w.motion, props: walk(w.motion.props) };
  if (w.film) out.film = walk(w.film, 'film', SPOKEN);
  return out;
}

/** The piece without the sentences that claim what nothing holds. */
export const withoutClaims = (w, p, brief) => withoutSentences(w,
  (s) => textClaims(s, p, brief).length > 0);
