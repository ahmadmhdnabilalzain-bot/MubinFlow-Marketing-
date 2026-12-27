// How a page's parts are painted, and when two parts do the same: every part
// is tried, and each different effect is shown once (page-seen-states.mjs).
// Two are one only where the tag, the looks at rest, what stands behind and
// the whole difference are the same, what newly shows told by its words and
// place as well, and what moved or grew by how much.
import crypto from 'node:crypto';

export const sha = (v) => crypto.createHash('sha256').update(v).digest('hex');

/** In the page: how each part on show is painted, and where. */
export function painted() {
  const LOOKS = ['color', 'backgroundColor', 'backgroundImage',
    'borderTopColor', 'borderTopWidth', 'borderBottomColor',
    'borderBottomWidth', 'outlineColor', 'outlineStyle', 'outlineWidth',
    'boxShadow', 'opacity', 'transform', 'textDecorationLine',
    'textDecorationColor', 'fontWeight', 'fontSize', 'filter'];
  const out = [];
  [...document.querySelectorAll('body *')].forEach((el, n) => {
    if (!el.checkVisibility({ visibilityProperty: true,
      opacityProperty: true })) return;
    const own = [...el.childNodes].filter((c) => c.nodeType === 3)
      .map((c) => c.data.trim()).join(' ');
    const r = el.getBoundingClientRect();
    for (const pseudo of [null, '::before', '::after']) {
      const s = getComputedStyle(el, pseudo);
      if (pseudo && s.content === 'none') continue;
      const words = [el.tagName, pseudo, pseudo ? s.content : own,
        el.getAttribute('src')];
      const looks = LOOKS.map((k) => s[k]);
      out.push({ n, pseudo,
        at: [r.x + scrollX, r.y + scrollY, r.width, r.height]
          .map(Math.round),
        drawn: [...words, ...looks].join('|').replaceAll(location.origin, ''),
        words: words.join('|').replaceAll(location.origin, ''),
        looks: looks.join('|') });
    }
  });
  return out;
}

/** In the page: the part's number, how many it holds, its tag and place,
 * and what stands behind it: the grounds of its parents and of whatever lies
 * under its middle. Over a picture or a shade its place is told too, so two
 * such parts are never one. */
export const partOf = (el) => {
  const r = el.getBoundingClientRect();
  const under = [];
  for (let at = el; at; at = at.parentElement) under.push(at);
  const stack = document.elementsFromPoint(r.x + r.width / 2,
    r.y + r.height / 2);
  under.push(...stack.slice(stack.indexOf(el) + 1)
    .filter((x) => !under.includes(x) && !el.contains(x)));
  let pictured = false;
  const behind = under.flatMap((x) => {
    const s = getComputedStyle(x);
    const drawn = /^(IMG|VIDEO|CANVAS|PICTURE|svg)$/.test(x.tagName);
    pictured ||= drawn || s.backgroundImage !== 'none';
    const bare = !drawn && s.backgroundImage === 'none' && s.opacity === '1'
      && s.filter === 'none' && /, 0\)$|^transparent$/.test(s.backgroundColor);
    return bare ? [] : [[s.backgroundColor, s.backgroundImage, s.opacity,
      s.filter]];
  });
  const x = Math.round(r.x + scrollX);
  const y = Math.round(r.y + scrollY);
  return { n: [...document.querySelectorAll('body *')].indexOf(el),
    size: el.querySelectorAll('*').length, tag: el.tagName, x, y,
    behind: pictured ? [behind, x, y] : behind };
};

const id = (x) => `${x.n}|${x.drawn}`;

/** What `after` paints or places that `rest` did not, and the key of that
 * effect. */
export function effectOf(how, part, rest, after) {
  const inside = (n) => n >= part.n && n <= part.n + part.size;
  const was = new Map(rest.map((x) => [`${x.n}|${x.pseudo}`, x]));
  const had = new Set(rest.map(id));
  const moved = (x) => {
    const old = inside(x.n) && was.get(`${x.n}|${x.pseudo}`);
    return old ? x.at.map((v, i) => v - old.at[i]) : [];
  };
  const changed = after.filter((x) => !had.has(id(x))
    || moved(x).some((v) => v !== 0));
  const where = (n) => (inside(n) ? n - part.n : `at ${n}`);
  const from = ([x, y, w, h]) => [x - part.x, y - part.y, w, h];
  // what was on show with the same words is told by its looks and how it
  // moved; what newly shows or says something else, whole
  const told = changed.map((x) => (was.get(`${x.n}|${x.pseudo}`)?.words
    === x.words ? [where(x.n), x.pseudo, x.looks, moved(x)]
    : [where(x.n), x.words, x.looks, from(x.at)]));
  const looks = rest.filter((x) => inside(x.n))
    .map((x) => [x.n - part.n, x.pseudo, x.looks]);
  return { changed,
    key: sha(JSON.stringify([how, part.tag, looks, part.behind, told])),
    // without each part's number: one added unseen moves them all
    hash: sha(JSON.stringify(changed.map((x) => [x.drawn, moved(x)]))) };
}
