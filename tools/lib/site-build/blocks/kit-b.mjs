// What the lane-b section designs share: the shapes a section's words
// may take (never writing one) and the block they make of them. Motion is
// scroll-linked CSS that rests on the natural state, so nothing runs by
// itself and there is nothing to pause.
import { esc } from '../html.mjs';
import { many, opens, shape, text } from './schema.mjs';
import { chapters, head, listOf, opening } from './parts.mjs';
import { titled } from './timeline.mjs';

export { esc, head };

/** Arabic-Indic digits read as western ones. */
export const western = (s) => String(s).replace(/[\u0660-\u0669]/g,
  (c) => c.charCodeAt(0) - 0x660);

const piped = (t) => t.split('|').map((c) => c.trim());

/** body -> items, or null. One reader for each shape of words. */
export const READ = {
  list: (body) => {
    const l = listOf(body);
    return l && !l.some((t) => t.includes('|'))
      ? l.map((say) => ({ say })) : null;
  },
  pairs: (body) => {
    const l = READ.list(body)?.map((x) => titled(x.say));
    return l?.every((x) => x.name) ? l : null;
  },
  table: (body) => {
    const l = listOf(body)?.map(piped);
    return l?.every((c) => c.length === 2 && c.every(Boolean))
      ? l.map(([name, say]) => ({ name, say })) : null;
  },
  chapters: (body) => chapters(body)?.map((c) => ({ name: c.title,
    say: c.text.join(' ') })) ?? null,
};

export const COPY = {
  list: '"## " heading, paragraphs, then "- " short items',
  pairs: '"## " heading, paragraphs, then "- Name: what it is" items',
  table: '"## " heading, paragraphs, then "- Name | detail" items',
  chapters: '"## " heading, paragraphs, then "### " parts, each with '
    + 'its own paragraph',
};

/** A block made of the section's own words. `b`: { id, when, not, shape,
 * min, max, fits(items), html(d, p), acts }. */
export function worded(b) {
  const item = shape({ say: text });
  return { id: b.id, when: b.when, not: b.not, copy: COPY[b.shape],
    screen: 'no', acts: b.acts,
    schema: opens({ items: many(item, b.min ?? 2) }),
    read(nodes) {
      const o = opening(nodes);
      const items = o?.body.length ? READ[b.shape](o.body) : null;
      const ok = items && items.length >= (b.min ?? 2)
        && items.length <= (b.max ?? 99) && (b.fits?.(items) ?? true);
      return ok ? { title: o.title, intro: o.intro, items } : null;
    },
    html: (d, p) => `${head(d)}\n${b.html(d, p)}` };
}

const listed = (filed, lang) => filed?.prices && { note:
  filed.prices.note?.[lang], plans: filed.prices.plans.map((p) => ({
    name: p.name[lang], amount: p.amount.toLocaleString('en-US'),
    value: p.amount, per: p.per?.[lang], featured: p.featured,
    points: p.points?.[lang] ?? [] })) };

/** A price design: the order's filed list and nothing else. */
export function priced(b) {
  return { id: b.id, when: b.when, not: b.not, screen: 'no',
    copy: '"## " heading and paragraphs; the plans come from the order',
    schema: opens({ plans: many(shape({ name: text, amount: text,
      points: many(text, 0) }), b.min ?? 1) }),
    read(nodes, { filed, lang = 'en' } = {}) {
      const o = opening(nodes);
      const list = listed(filed, lang);
      if (!o || o.body.length || !list) return null;
      return { title: o.title, intro: o.intro, ...list };
    },
    html: (d, p) => `${head(d)}\n${b.html(d, p)}${d.note
      ? `\n<p class="bk-note">${esc(d.note)}</p>` : ''}` };
}

/** A proof design: only filed quotes. */
export function quoted(b) {
  return { id: b.id, when: b.when, not: b.not, screen: 'no',
    copy: '"## " heading and paragraphs; the quotes come from the order',
    schema: opens({ quotes: many(shape({ quote: text, who: text }),
      b.min ?? 1) }),
    read(nodes, { filed, lang = 'en' } = {}) {
      const o = opening(nodes);
      const quotes = (filed?.proof ?? []).map((q) => ({
        quote: q.quote[lang], who: q.name[lang], role: q.role?.[lang] }));
      if (!o || o.body.length || quotes.length < (b.min ?? 1)) return null;
      return { title: o.title, intro: o.intro, quotes };
    },
    html: (d, p) => `${head(d)}\n${b.html(d, p)}` };
}

export const money = (p) => `<bdi><small>AED</small> ${p.amount}</bdi>`;
export const points = (p) => `<ul>\n${p.points.map((t) => `<li>${esc(t)
}</li>`).join('\n')}\n</ul>`;
export const who = (q) => `<figcaption><b>${esc(q.who)}</b>${q.role
  ? `\n<span>${esc(q.role)}</span>` : ''}</figcaption>`;
/** A name's first letter (past an Arabic article), set as a mark. */
export const initial = (t) => esc([...String(t).trim()
  .replace(/^\u0627\u0644(?=.)/, '')][0] ?? '');
export const acts = (p) => (p.acts ? `\n<div class="bk-do">${p.acts}</div>`
  : '');
