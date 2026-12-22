// A process told step by step: a line that draws itself as the visitor
// reads down, each step lit as the line reaches it.
import { esc } from '../html.mjs';
import { many, opens, shape, text } from './schema.mjs';
import { head, listOf, opening } from './parts.mjs';
import { picAt, pic } from './parts-media.mjs';

/** "Name: what happens" as the two parts; else the whole line. */
export function titled(line) {
  const m = /^([^:：]+)[:：]\s+(\S.*)$/.exec(line);
  return m ? { name: m[1], say: m[2] } : { say: line };
}

export default {
  id: 'timeline',
  when: 'the list items are steps that happen in order, three or more',
  not: 'the items are features with no order, or prices or figures',
  copy: '"## " heading, paragraphs, then "- Name: what happens" items',
  screen: 'no',
  schema: opens({ steps: many(shape({ say: text }), 3) }),
  read(nodes) {
    const o = opening(nodes);
    const list = o && listOf(o.body);
    return list?.length >= 3 && !list.some((t) => t.includes('|'))
      ? { title: o.title, intro: o.intro, steps: list.map(titled) } : null;
  },
  shots: (d) => d.steps.map((s) => ({ name: s.name ?? s.say, say: s.say })),
  html(d, p) {
    const steps = d.steps.map((s, i) => `<li style="--i:${i}">\n<i `
      + `aria-hidden="true"></i>\n${pic(picAt(p, i))}<div class=`
      + `"bk-say">\n${s.name ? `<h3>${esc(s.name)}</h3>\n` : ''}<p>${
        esc(s.say)}</p>\n</div>\n</li>`);
    return `${head(d)}\n<ol class="bk-line" style="--n:${
      Math.min(d.steps.length, 4)}">\n${steps.join('\n')}\n</ol>`;
  },
};
