// First-screen parts from the text of a page (4qn). Input is the
// markdown of `tools/web.mjs read`, or plain rendered text. Text only.
const SKIP_HEAD = /^(skip|menu|cookie|search|navigation|main menu)/i;
const re = (parts, flags = 'i') => new RegExp(parts.join(''), flags);
const CTA = re(['^(try|get|start|learn|explore|see|watch|shop|buy|book|',
  'request|contact|view|compare|read|discover|sign|join|talk|demo|free|',
  'meet|build|create|find|browse)']);
const PROOF = re(['(\\d[\\d,.]*\\s*[kKmM+%]?\\+?\\s+(million|customers|',
  'companies|users|businesses|apps|countries|organi[sz]ations|teams)|',
  'trusted by|\\b#1\\b|brands that trust|join \\d|\\d+%\\s+\\w+|million)']);
const CATEGORY = re(['\\b(software|platform|crm|erp|suite|apps?|cloud|ai|',
  'agents?|operating system|solutions?|tools?|products?|workflows?|',
  'enterprise)\\b']);
const AUDIENCE = re(['\\b(business(es)?|companies|teams?|customers?|',
  'enterprise|everyone|people|your|you|organi[sz]ations?|employees|',
  'specialists|startups?)\\b']);
const OUTCOME = re(['\\b(grow|faster|simplif\\w+|automat\\w+|run|scale|',
  'ship|save|connect|unite|work|get it done|put .* to work|decisions?)',
  '\\b']);

export const words = (s) => (s || '').split(/\s+/).filter(Boolean).length;

function clean(s) {
  return s.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\*\*|__|\\\*|\\\+/g, '').replace(/\\/g, '')
    .replace(/\s+/g, ' ').replace(/^[_\s]+|[_\s]+$/g, '').trim();
}

export function lineKind(raw) {
  const t = raw.trim();
  if (!t) return null;
  const indent = raw.length - raw.trimStart().length;
  const list = /^[-•*]\s+/.test(t);
  const body = t.replace(/^[-•*]\s+/, '');
  const h = /^(#{1,6})\s+(.*)$/.exec(body);
  const links = [...raw.matchAll(/(?<!!)\[([^\]]+)\]\([^)]*\)/g)]
    .map((m) => clean(m[1]));
  const text = clean(h ? h[2] : body);
  return { raw, text, list, indent, head: h ? h[1].length : 0, links };
}

export function toLines(md) {
  const out = [];
  for (const raw of md.split('\n')) {
    if (/^>/.test(raw.trim())) continue;
    const k = lineKind(raw);
    if (!k || !k.text) continue;
    const prev = out[out.length - 1];
    const open = prev && prev.head && (prev.raw.match(/\*\*/g) || [])
      .length % 2 === 1;
    if (open && !k.head) {
      prev.text = clean(`${prev.text} ${k.text}`);
      prev.raw += '**';
      continue;
    }
    out.push(k);
  }
  return out;
}

const titleOf = (lines) => (lines.find((l) => l.head === 1) || {}).text || '';
const navOf = (lines, at) => [...new Set(lines.slice(0, at)
  .filter((l) => l.list && l.indent < 2 && !l.head && !/http|\s-\s/.test(l.text)
    && words(l.text) <= 3 && /[A-Za-z]{3}/.test(l.text)
    && !/^(skip|select)/i.test(l.text))
  .map((l) => l.text))].slice(0, 10);

export function buttonsOf(seg) {
  const seen = [];
  for (const l of seg) {
    for (const t of l.links) {
      if (words(t) <= 6 && CTA.test(t) && !/^read (more|less)$/i.test(t)
        && !seen.includes(t)) seen.push(t);
    }
  }
  return seen.slice(0, 2);
}

const proofOf = (seg) => {
  const hit = seg.find((l) => !l.head && PROOF.test(l.text)
    && words(l.text) <= 40);
  return hit ? hit.text.slice(0, 200) : '';
};

export function statsOf(headline, lead) {
  const hit = (re, s) => [...new Set((s.match(new RegExp(re, 'gi')) || [])
    .map((x) => x.toLowerCase()))];
  return {
    headlineWords: words(headline), leadWords: words(lead),
    category: hit(CATEGORY.source, headline),
    audience: hit(AUDIENCE.source, headline),
    outcome: hit(OUTCOME.source, headline),
    leadCategory: hit(CATEGORY.source, lead),
    leadAudience: hit(AUDIENCE.source, lead),
  };
}

// No heading survived reading: the page title's tagline is the only
// first-screen message left, and is marked as such.
export function fromTitle(title) {
  const parts = title.split(/\s+[|\-–:]\s+/).map((p) => p.trim());
  const tag = parts.length > 1
    ? parts.sort((a, b) => words(b) - words(a))[0] : '';
  const tail = title.split(/\s+[|\-–]\s+/).pop().trim();
  const headline = /^[A-Z][a-z]+( [A-Za-z]+){1,6}$/.test(tail) ? tail : tag;
  return { title, headline: parts.length > 1 ? headline : '',
    headlineFrom: 'title', eyebrow: '', lead: '', primary: '',
    secondary: '', proof: '', nav: [], stats: statsOf(headline, '') };
}

export function parseFirstScreen(text) {
  const lines = toLines(text);
  const at = lines.findIndex((l) => l.head >= 2 && !l.list
    && l.indent < 2 && !l.raw.startsWith(' ')
    && !SKIP_HEAD.test(l.text) && words(l.text) >= 2);
  if (at < 0) return fromTitle(titleOf(lines));
  const head = lines[at];
  const pre = lines[at - 1];
  const eyebrow = pre && !pre.head && !pre.list && words(pre.text) <= 5
    && pre.text !== titleOf(lines) ? pre.text : '';
  let end = lines.findIndex((l, i) => i > at && l.head && !l.list);
  if (end < 0) end = lines.length;
  const lead = (lines.slice(at + 1, end).find((l) => !l.list && !l.head
    && words(l.text) >= 5 && !l.links.length) || {}).text || '';
  const seg = lines.slice(at, Math.min(lines.length, at + 14));
  const [primary = '', secondary = ''] = buttonsOf(seg);
  return { title: titleOf(lines), eyebrow, headline: head.text, lead,
    primary, secondary, proof: proofOf(seg), nav: navOf(lines, at),
    stats: statsOf(head.text, lead) };
}
