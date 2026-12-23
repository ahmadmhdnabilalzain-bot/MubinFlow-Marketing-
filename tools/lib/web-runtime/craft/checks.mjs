// What the assembler checks for the craft blocks before it builds: the
// markup each one works over. Each refusal is a sentence the model can
// act on.
import { childCount } from '../fx/scroll-check.mjs';

const count = (inner, re) => [...inner.matchAll(re)].length;

const kids = (min, max) => (inner) => {
  const n = childCount(inner);
  return n >= min && n <= max ? null : `holds ${min} to ${max} child `
    + `elements (${n} found)`;
};
const some = (re, min, what, max = Infinity) => (inner) => {
  const n = count(inner, re);
  return n >= min && n <= max ? null : `${what} (${n} found)`;
};
const attr = (name) => (_, open) => (new RegExp(`\\s${name}=("[^"]+"|`
  + `'[^']+')`).test(open) ? null : `needs ${name}="(words in the page's `
  + 'language)" on the mount');

export const RULES = {
  'drawer-menu': [some(/<a\b[^>]*\shref=/gi, 2, 'holds two to twelve <a> '
    + 'links', 12)],
  'command-find': [attr('data-label'), attr('data-empty'),
    some(/<li\b[^>]*>\s*<a\b/gi, 4, 'holds a <ul> of at least four <li><a>')],
  'shrink-header': [some(/<nav\b/gi, 1, 'holds the brand, then a <nav>')],
  'bottom-sheet': [attr('data-label'), some(/\sdata-sheet\b/gi, 1,
    'holds one <div data-sheet>', 1)],
  'peek-card': [some(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<img\b/gi, 3,
    'holds at least three <li><a> each with an <img>')],
  'card-expand': [attr('data-label'), kids(2, 9),
    some(/<article\b/gi, 2, 'holds two or more <article>'),
    some(/\sdata-more\b/gi, 2, 'each card holds a <div data-more>')],
  'lightbox-flight': [kids(2, 12), some(/<figure\b[^>]*>\s*<img\b/gi, 2,
    'holds <figure> children, each starting with an <img>')],
  'coverflow-stage': [attr('data-label'), kids(3, 12),
    some(/<figure\b[^>]*>\s*<img\b/gi, 3, 'holds three <figure> with <img>')],
  'swipe-deck': [attr('data-label'), kids(3, 8)],
  'filter-shuffle': [attr('data-all'), kids(6, 60),
    some(/\sdata-kind="[^"]+"/gi, 6, 'each item holds data-kind')],
};

/** Faults of one craft mount; [] for a block with no craft rule. */
export function craftFaults(d, inner, open = '') {
  return (RULES[d.id] ?? []).map((rule) => rule(inner, open))
    .filter(Boolean).map((m) => `${d.id}: the mount ${m}`);
}
