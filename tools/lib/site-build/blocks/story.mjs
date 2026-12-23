// A product story driven by the scroll: the product stays in view and
// turns, its camera moving over the screen, as each chapter passes.
import { esc } from '../html.mjs';
import { many, opens, shape, text } from './schema.mjs';
import { chapters, head, img, opening, paras } from './parts.mjs';
import { picAt, pic } from './parts-media.mjs';

const stage = (d, p) => (p.screen ? '<div class="bk-pin">\n<div class='
  + `"bk-slab">${img(p.screen, d.title)}</div>\n<div class="bk-bar" `
  + 'aria-hidden="true"><i></i></div>\n</div>\n' : '');

export default {
  id: 'story',
  when: 'three or more chapters tell how one product or service is used, '
    + 'best with its own screen to show',
  not: 'the chapters are questions, or unrelated features',
  copy: '"## " heading, paragraphs, then three or more "### " chapters each '
    + 'with its own paragraph',
  screen: 'optional',
  schema: opens({ chapters: many(shape({ title: text,
    text: many(text) }), 3) }),
  read(nodes) {
    const o = opening(nodes);
    const list = o && chapters(o.body);
    return list?.length >= 3 && !list.some((c) => /[?؟]$/.test(c.title))
      ? { title: o.title, intro: o.intro, chapters: list } : null;
  },
  // a story with a screen is pictured by that screen
  shots: (d, given) => (given.screen ? [] : d.chapters
    .map((c) => ({ name: c.title, say: c.text.join(' ') }))),
  html(d, p) {
    // with no screen each chapter may carry its own picture
    const list = d.chapters.map((c, i) => `<li style="--i:${i}">\n${
      p.screen ? '' : pic(picAt(p, i))}<div class="bk-say">\n<h3>${
      esc(c.title)}</h3>\n${paras(c.text)}\n</div>\n</li>`);
    return `${head(d)}\n<div class="bk-story${p.screen ? '' : ' bk-bare'
    }">\n${stage(d, p)}<ol class="bk-chapters">\n${list.join('\n')
    }\n</ol>\n</div>`;
  },
};
