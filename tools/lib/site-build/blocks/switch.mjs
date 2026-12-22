// Before and after: two radio buttons named by the copy's own "###"
// headings turn the panel; arrows move between them, no script.
import { esc } from '../html.mjs';
import { many, opens, shape, text } from './schema.mjs';
import { head, opening } from './parts.mjs';
import { picAt, pic } from './parts-media.mjs';

/** Exactly two "###" sides, each with its own list. */
function sidesOf(body) {
  const out = [];
  for (const n of body) {
    if (n.k === 'h3') out.push({ name: n.t, items: [] });
    else if (n.k === 'li' && out.length) out.at(-1).items.push(n.t);
    else return null;
  }
  return out.length === 2 && out.every((s) => s.items.length) ? out : null;
}

export default {
  id: 'switch',
  when: 'the words set the way things were against the way they are with '
    + 'the client, as two short lists',
  not: 'there is no filed basis for the "after", or the two lists do not '
    + 'answer each other',
  copy: '"## " heading, paragraphs, then "### " before with "- " items and '
    + '"### " after with "- " items',
  screen: 'no',
  schema: opens({ sides: many(shape({ name: text, items: many(text) }), 2) }),
  read(nodes) {
    const o = opening(nodes);
    const sides = o && sidesOf(o.body);
    return sides ? { title: o.title, intro: o.intro, sides } : null;
  },
  // one picture for the panel: the way things are with the client
  shots: (d) => [{ name: d.title, say: d.sides[1].items.join('; ') }],
  html(d, p) {
    const radios = d.sides.map((s, i) => `<input type="radio" name="bk-s${
      p.n}" id="bk-s${p.n}-${i}"${i ? ' checked' : ''}>\n<label class=`
      + `"bk-l${i}" for="bk-s${p.n}-${i}">${esc(s.name)}</label>`);
    // one picture for both: grey before, in colour after
    const panels = d.sides.map((s, i) => `<div class="bk-p${i}">\n${
      pic(picAt(p, 0))}<ul>\n${s.items.map((t) => `<li>${esc(t)}</li>`)
      .join('\n')}\n</ul>\n</div>`);
    return `${head(d)}\n<div class="bk-switch bk-opt" role="group" `
      + `aria-label="${esc(d.title)}">\n${radios.join('\n')}\n<div class=`
      + `"bk-panels">\n${panels.join('\n')}\n</div>\n</div>`;
  },
};
