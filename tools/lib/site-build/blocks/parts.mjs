// What the section blocks share: reading a section's own nodes (never
// writing a word) and the head every block opens with.
import { esc, tagOf } from '../html.mjs';

export const of = (nodes, ...k) => nodes.filter((n) => k.includes(n.k));

/** The h2 and the paragraphs before the first h3 or list item. */
export function opening(nodes) {
  if (nodes[0]?.k !== 'h2') return null;
  const rest = nodes.slice(1);
  const cut = rest.findIndex((n) => n.k !== 'p');
  return { title: nodes[0].t,
    intro: (cut < 0 ? rest : rest.slice(0, cut)).map((n) => n.t),
    body: cut < 0 ? [] : rest.slice(cut) };
}

/** h3 chapters, each with its own paragraphs; null if anything else. */
export function chapters(body) {
  const out = [];
  for (const n of body) {
    if (n.k === 'h3') out.push({ title: n.t, text: [] });
    else if (n.k === 'p' && out.length) out.at(-1).text.push(n.t);
    else return null;
  }
  return out.length && out.every((c) => c.text.length) ? out : null;
}

/** The list items, when the body is a list and nothing else. */
export const listOf = (body) => (body.length
  && body.every((n) => n.k === 'li') ? body.map((n) => n.t) : null);

export const paras = (list) => list.map((t) => tagOf({ k: 'p', t }))
  .join('\n');

export const head = (d) => `<header class="bk-head">\n${
  tagOf({ k: 'h2', t: d.title })}\n${paras(d.intro)}\n</header>`;

export const img = (s, alt, cls = '') => `<img${cls ? ` class="${cls}"` : ''
} src="${s.src}" width="${s.w}" height="${s.h}" alt="${esc(alt)}" `
  + 'loading="lazy">';
