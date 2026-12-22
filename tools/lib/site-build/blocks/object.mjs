// The product as a solid thing in space: a slab with real thickness and
// the frames behind it, turning to face the visitor as it arrives.
// Without scroll timelines, or with less motion asked for, it stands
// still.
import { esc, mount } from '../html.mjs';
import { many, opens, text } from './schema.mjs';
import { head, img, listOf, opening } from './parts.mjs';

export default {
  id: 'object',
  when: 'one product picture deserves the whole width: a launch, a flagship '
    + 'screen, a thing the client makes',
  not: 'there is no true picture of it, or the page already shows that '
    + 'picture elsewhere',
  copy: '"## " heading, paragraphs, and optionally up to a handful of "- " '
    + 'facts under it',
  screen: 'required',
  schema: opens({ facts: many(text, 0) }),
  read(nodes) {
    const o = opening(nodes);
    if (!o || !o.intro.length) return null;
    const facts = o.body.length ? listOf(o.body) : [];
    return facts && !facts.some((f) => f.includes('|'))
      ? { title: o.title, intro: o.intro, facts } : null;
  },
  html(d, p) {
    const facts = d.facts.length ? `\n<ul class="bk-facts">\n${d.facts
      .map((f) => `<li>${esc(f)}</li>`).join('\n')}\n</ul>` : '';
    return `${head(d)}\n${p.model ? turning(d, p) : tilted(d, p)}${facts}`;
  },
};

/** The filed model, turned by the page's viewer block; its poster is the
 * product's picture, so the page reads whole without it. */
const turning = (d, p) => '<figure class="bk-model">\n' + mount('ar-viewer',
  { src: p.model, poster: p.screen.src, alt: d.title, lang: p.lang ?? 'en' },
  img(p.screen, d.title), 'bk-view') + '\n</figure>';

const tilted = (d, p) => '<figure class="bk-space">\n<div class="bk-solid">'
  + '\n<i class="bk-ghost" aria-hidden="true"></i>\n<i class="bk-ghost '
  + 'bk-far" aria-hidden="true"></i>\n<i class="bk-edge" '
  + 'aria-hidden="true"></i>\n<i class="bk-base" aria-hidden="true">'
  + `</i>\n${img(p.screen, d.title)}\n</div>\n</figure>`;
