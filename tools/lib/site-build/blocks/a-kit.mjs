// The readers the lane-a section designs share (openings, stories,
// features, comparisons, object scenes, galleries). Each design keeps its
// own markup and stylesheet; here only the order's own nodes are read.
// Every movement is tied to the visitor's scroll, so nothing loops and
// with less motion asked for each design stands still, whole.
import { esc } from '../html.mjs';
import { many, opens, shape, text } from './schema.mjs';
import { chapters, head, img, listOf, opening } from './parts.mjs';
import { picAt, pic } from './parts-media.mjs';
import { titled } from './timeline.mjs';

/** The copy shapes, worded once so the writer is told each only once. */
export const SHAPE = {
  facts: '"## " heading, paragraphs, then three or more "- " short facts',
  tiles: '"## " heading, paragraphs, then "### " parts or "- Name: what" '
    + 'items',
  chapters: '"## " heading, paragraphs, then three or more "### " chapters '
    + 'each with its own paragraph',
  table: '"## " heading, paragraphs, then "- Question | Other | Ours" items; '
    + 'the first item names the columns',
  screen: '"## " heading, paragraphs, then three or more "- " short facts',
};

const facts = (body, min) => {
  const list = listOf(body);
  return list?.length >= min && !list.some((t) => t.includes('|'))
    ? { facts: list } : null;
};

const read = {
  facts: (o, min) => facts(o.body, min),
  screen: (o, min) => (o.intro.length ? facts(o.body, min) : null),
  tiles: (o, min) => {
    const tiles = chapters(o.body)?.map((c) => ({ name: c.title,
      say: c.text.join(' ') })) ?? listOf(o.body)?.map(titled);
    return tiles?.length >= min && tiles.every((t) => t.name && t.say
      && !t.say.includes('|')) ? { tiles } : null;
  },
  chapters: (o, min) => {
    const list = chapters(o.body);
    return list?.length >= min && !list.some((c) => /[?؟]$/.test(c.title))
      ? { chapters: list.map((c) => ({ title: c.title,
        say: c.text.join(' ') })) } : null;
  },
  table: (o, min) => {
    const lines = listOf(o.body)?.map((l) => l.split('|')
      .map((c) => c.trim()));
    if (!lines || lines.length < min) return null;
    const [columns, ...rows] = lines;
    return columns.length >= 3 && rows.every((r) => r.length
      === columns.length && r.every(Boolean)) ? { columns, rows } : null;
  },
};

const PROPS = {
  facts: (n) => ({ facts: many(text, n) }),
  screen: (n) => ({ facts: many(text, n) }),
  tiles: (n) => ({ tiles: many(shape({ name: text, say: text }), n) }),
  chapters: (n) => ({ chapters: many(shape({ title: text, say: text }), n) }),
  table: (n) => ({ columns: many(text, 3), rows: many(many(text, 3), n - 1) }),
};

const SHOTS = {
  tiles: (d) => d.tiles.map((t) => ({ name: t.name, say: t.say })),
  chapters: (d) => d.chapters.map((c) => ({ name: c.title, say: c.say })),
};

/** A design: `kind` names the shape it reads, `min` its fewest items. */
export function design(p) {
  const { kind, min = 3, body, pictured, ...rest } = p;
  return { screen: kind === 'screen' ? 'required' : 'no', ...rest,
    copy: SHAPE[kind], schema: opens(PROPS[kind](min)),
    read(nodes) {
      const o = opening(nodes);
      const got = o && read[kind](o, min);
      return got ? { title: o.title, intro: o.intro, ...got } : null;
    },
    ...(pictured ? { shots: SHOTS[kind] } : {}),
    html: (d, ctx) => `${head(d)}\n${body(d, ctx)}`,
  };
}

export const li = (list, fn) => list.map((x, i) => `<li style="--i:${i}">\n${
  fn(x, i)}\n</li>`).join('\n');

export const items = (list, fn, cls, tag = 'ul') => `<${tag} class="${cls
}" style="--n:${list.length}">\n${li(list, fn)}\n</${tag}>`;

/** A name and what it says, as a heading and a paragraph. */
export const told = (name, say) => `<h3>${esc(name)}</h3>\n<p>${
  esc(say)}</p>`;

/** A tile's picture, or nothing: the design stands in type without it. */
export const shot = (p, i) => pic(picAt(p, i), 'bk-pic');

export const num = (i) => `<b class="bk-no" aria-hidden="true">${
  String(i + 1).padStart(2, '0')}</b>\n`;

export { esc, img };
