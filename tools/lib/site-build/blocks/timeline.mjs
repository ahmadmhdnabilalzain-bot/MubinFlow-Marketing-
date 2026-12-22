// A process told step by step: a line that draws itself as the visitor
// reads down, each step lit as the line reaches it.
import { esc } from '../html.mjs';
import { many, opens, shape, text } from './schema.mjs';
import { head, listOf, opening } from './parts.mjs';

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
  html(d) {
    const steps = d.steps.map((s) => `<li>\n<i aria-hidden="true"></i>\n${
      s.name ? `<h3>${esc(s.name)}</h3>\n` : ''}<p>${esc(s.say)}</p>\n</li>`);
    return `${head(d)}\n<ol class="bk-line">\n${steps.join('\n')}\n</ol>`;
  },
};
