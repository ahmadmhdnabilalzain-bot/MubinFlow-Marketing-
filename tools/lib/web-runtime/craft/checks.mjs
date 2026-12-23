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

const table = some(/<thead\b[\s\S]*<tbody\b/gi, 1,
  'holds a <table> with <thead> and <tbody>');

const wa = (...slots) => (inner) => {
  const a = /<a\b[^>]*>/i.exec(inner)?.[0] ?? '';
  return /href="https:\/\/wa\.me\/\d+"/.test(a) && slots.every((s) =>
    new RegExp(`data-message="[^"]*\\${s}`).test(a)) ? null : 'holds an '
    + `<a href="https://wa.me/(number)" data-message="... ${slots.join(' ')}">`;
};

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
  'finish-picker': [attr('data-label'), kids(2, 8),
    some(/<figure\b[^>]*\sdata-swatch="#[0-9a-f]{6}"/gi, 2,
      'holds <figure data-swatch="#rrggbb"> children', 8)],
  'coverflow-stage': [attr('data-label'), kids(3, 12),
    some(/<figure\b[^>]*>\s*<img\b/gi, 3, 'holds three <figure> with <img>')],
  'swipe-deck': [attr('data-label'), kids(3, 8)],
  'filter-shuffle': [attr('data-all'), kids(6, 60),
    some(/\sdata-kind="[^"]+"/gi, 6, 'each item holds data-kind')],
  'cube-turn': [attr('data-label'), kids(4, 4)],
  'orbit-ring': [attr('data-label'), kids(5, 12),
    some(/<figure\b[^>]*>\s*<img\b/gi, 5, 'holds five <figure> with <img>')],
  'flip-board': [attr('data-label'), table, some(/<tr\b/gi, 3,
    'holds a heading row and two to twelve rows', 13)],
  'sort-table': [table, some(/<tr\b/gi, 5, 'holds at least four rows')],
  'iso-stack': [some(/<li\b/gi, 3, 'holds an <ol> of three to six <li>', 6),
    some(/<h3\b/gi, 3, 'each <li> has an <h3> and a <p>')],
  'depth-timeline': [some(/<ol\b/gi, 1, 'holds one <ol>', 1),
    some(/<time\b/gi, 3, 'holds three <li> each with a <time>')],
  'dial-select': [attr('data-label'), some(/<li\b/gi, 3,
    'holds a <ul> of three to eight <li>', 8),
    some(/<h3\b/gi, 3, 'each <li> has an <h3>')],
  'tilt-tabs': [kids(2, 5), some(/\sdata-tab="[^"]+"/gi, 2,
    'gives each child data-tab', 5)],
  'loupe-glass': [some(/<img\b/gi, 1, 'holds one <img>', 1)],
  'hotspot-picture': [some(/<figure\b[^>]*>\s*<img\b/gi, 1,
    'holds a <figure> with one <img>', 1),
    some(/<li\b[^>]*\sdata-x=[^>]*\sdata-y=/gi, 2,
      'holds two to eight <li data-x data-y>', 8)],
  'column-towers': [table, some(/<tr\b/gi, 4,
    'holds a heading row and three to eight rows', 9)],
  'ring-share': [some(/<li\b[^>]*\sdata-value="\d/gi, 2,
    'holds a <ul> of two to seven <li data-value>', 7)],
  'copy-card': [attr('data-label'), attr('data-done'),
    some(/<dd\b/gi, 1, 'holds a <dl> of <div><dt><dd>')],
  'visit-planner': [some(/<ul\b/gi, 2, 'holds a <ul> of days, then of times',
    2), wa('{day}', '{time}')],
  'enquiry-tray': [attr('data-add'), attr('data-added'),
    some(/<li\b/gi, 2, 'holds a <ul> of names'), wa('{list}')],
  'step-wizard': [some(/<form\b/gi, 1, 'holds one <form>', 1),
    some(/<fieldset\b/gi, 2, 'holds two to four <fieldset>', 4),
    some(/type=["']?submit|<button(?![^>]*type=)/gi, 1,
      'holds one submit button', 1)],
  'chat-answers': [some(/<dt\b/gi, 3, 'holds three to eight <dt> and <dd>', 8),
    some(/<dd\b/gi, 3, 'holds an answer for each question', 8)],
  'countdown-tiles': [attr('data-ended'),
    some(/<time\b[^>]*\sdatetime="\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?\+04:00"/gi,
      1, 'holds one <time datetime> in UAE time (+04:00)', 1)],
  'wheel-picker': [attr('data-label'), some(/<li\b/gi, 5,
    'holds a <ul> of five to twenty <li>', 20),
    some(/<h3\b/gi, 5, 'each <li> has an <h3>')],
  'scroll-deck': [kids(3, 6)],
  'fold-panels': [attr('data-label'), kids(3, 3)],
  'page-book': [attr('data-label'), kids(3, 10)],
  'depth-window': [some(/<figure\b/gi, 1, 'holds one <figure>', 1),
    some(/<img\b/gi, 1, 'holds one <img>', 1),
    some(/<figcaption\b/gi, 1, 'holds a <figcaption>', 1)],
  'floor-index': [some(/<li\b[^>]*\sdata-floor="[^"]+"/gi, 3,
    'holds an <ol> of three to twelve <li data-floor>', 12),
    some(/<h3\b/gi, 3, 'each floor has an <h3>')],
  'spin-viewer': [attr('data-label'), some(/<img\b/gi, 8,
    'holds eight to thirty-six <img>', 36)],
};

/** Faults of one craft mount; [] for a block with no craft rule. */
export function craftFaults(d, inner, open = '') {
  return (RULES[d.id] ?? []).map((rule) => rule(inner, open))
    .filter(Boolean).map((m) => `${d.id}: the mount ${m}`);
}
