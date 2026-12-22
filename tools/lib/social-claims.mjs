// What a piece may claim (LEDGER 4zd), checked by code in both
// languages: every figure must stand in a filed fact, and a claim to be
// the best, the first or the only needs a filed proof. Our own drafted
// lines are no fact and no proof.

const DRAFT = /^our draft/i;
const say = (x) => (typeof x === 'string' ? [x] : x?.say
  && !DRAFT.test(x.source ?? '') ? [x.say] : []);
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
const NUMBERING = /(^|\n)\s*\d[.)]\s/g;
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
  const tops = SUPERLATIVES.map((re) => re.exec(text)?.[0])
    .filter((x) => x && !proof.includes(squash(x)));
  return [...[...new Set(figures)].map((x) => `the figure "${x}" is in no `
    + 'filed fact: write it without the figure'),
  ...tops.map((x) => `"${x.trim()}" is a claim no filed proof holds: show `
    + 'the strength by what really changes instead')];
}

// a colour, a file or an id is no word a reader meets
const CODE = /^(#[0-9a-f]{3,8}|[a-z0-9]+([-_./][a-z0-9]+)+)$/i;

/** The piece with every sentence that claims too much taken out, where
 * something is left to say; the rest stays and is marked by the caller. */
export function withoutClaims(w, p, brief) {
  const clean = (text) => {
    if (CODE.test(text)) return text;
    const kept = text.split(/(?<=[.!?؟\n])/)
      .filter((s) => !textClaims(s, p, brief).length).join('').trim();
    return kept || text;
  };
  const walk = (v, key) => {
    if (typeof v === 'string') return key === 'picture' ? v : clean(v);
    if (Array.isArray(v)) return v.map((x) => walk(x, key));
    if (!v || typeof v !== 'object') return v;
    return Object.fromEntries(Object.entries(v).map(([k, x]) =>
      [k, ['picture', 'screen'].includes(k) ? x : walk(x, k)]));
  };
  const out = { ...w };
  if (w.caption) out.caption = walk(w.caption);
  if (w.design) out.design = { ...w.design,
    ...(w.design.copy ? { copy: walk(w.design.copy) } : {}),
    ...(w.design.slides ? { slides: walk(w.design.slides) } : {}) };
  if (w.adScript) out.adScript = walk(w.adScript);
  return out;
}
