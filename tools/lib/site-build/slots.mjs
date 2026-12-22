// A section the seat lays out itself: its own markup with named slots
// that code fills from the signed copy. The markup may hold no word of
// its own, only plain containers with its own "x-" class names, so it
// cannot add, drop, hide or load anything. The same markup carries the
// Arabic words and mirrors through logical CSS.
import { tagOf } from './html.mjs';

export const SLOTS = ['h', 'lead', 'more', 'list', 'screen', 'actions'];
const MUST = ['h', 'lead', 'more', 'list'];
const TAGS = new Set(['div', 'span', 'figure', 'aside', 'header']);
const SLOT = /\{\{(\w+)\}\}/g;
const TAG = /<(\/?)([a-z0-9]+)((?:\s+class="[a-z0-9 -]*")?)\s*>/g;
const CLASS = /^(x-[a-z0-9-]+|rv)$/;
export const HTML_LIMIT = 2000;

function tagFaults(html) {
  const out = [];
  const open = [];
  for (const [, end, name, cls] of html.matchAll(TAG)) {
    if (!TAGS.has(name)) out.push(`html: the tag <${name}> is not allowed`);
    if (end) {
      if (open.pop() !== name) out.push('html: tags do not balance');
    } else open.push(name);
    const bad = (cls.match(/"([^"]*)"/)?.[1] ?? '').split(' ')
      .filter((c) => c && !CLASS.test(c));
    if (bad.length) out.push(`html: class "${bad[0]}" must start x-`);
  }
  if (open.length) out.push('html: tags do not balance');
  return out;
}

/** Why a section's markup cannot be used. */
export function slotFaults(html, screen) {
  if (typeof html !== 'string') return ['html: not a string'];
  const out = [...tagFaults(html)];
  if (html.length > HTML_LIMIT) out.push(`html: over ${HTML_LIMIT} characters`);
  // whatever is neither an allowed tag nor a slot would be a word or an
  // attribute of the seat's own
  if (html.replace(TAG, '').replace(SLOT, '').trim()) {
    out.push('html: only containers with a class, and slots');
  }
  const used = [...html.matchAll(SLOT)].map((m) => m[1]);
  for (const s of used) {
    if (!SLOTS.includes(s)) out.push(`html: no slot {{${s}}}`);
  }
  for (const s of SLOTS) {
    const n = used.filter((u) => u === s).length;
    if (n > 1) out.push(`html: {{${s}}} twice`);
    if (!n && MUST.includes(s)) out.push(`html: {{${s}}} is missing`);
  }
  if (used.includes('screen') && !screen) out.push('html: {{screen}} needs '
    + 'a screen');
  return [...new Set(out)];
}

/** The markup with the section's own nodes in its slots. */
export function fillSlots(html, nodes, { figure = '', acts = '' }) {
  const [head, ...rest] = nodes;
  const lead = rest.find((n) => n.k === 'p');
  const tags = (list) => list.map((n) => tagOf(n)).join('\n');
  const items = rest.filter((n) => n.k === 'li');
  const fill = { h: tagOf(head), lead: lead ? tagOf(lead) : '',
    more: tags(rest.filter((n) => n !== lead && n.k !== 'li')),
    list: items.length ? `<ul>\n${tags(items)}\n</ul>` : '',
    screen: figure, actions: acts };
  return html.replace(SLOT, (_, s) => fill[s]);
}
