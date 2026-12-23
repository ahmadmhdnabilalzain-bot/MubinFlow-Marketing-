// One record, two readers: the broker's screen and the client's, side by
// side, the value they share ringed on both at once. A switch chooses
// what is followed; it is plain radio buttons, so it works by keyboard
// and by touch with no script.
import { esc, tagOf } from '../html.mjs';
import { said } from '../ui-words.mjs';
import { rings, shot, shown, within } from './shot.mjs';

const KEY = { claim: 'recordClaim', person: 'recordClient',
  company: 'recordCompany' };

/** A record's label in the page's language; null where there is none
 * that has passed the language's gate. */
const label = (id, lang, words) => said(words, lang, KEY[id] ?? id);

// on a phone a desk screen is read close, round its shared value
const ZOOM = 2.4;
const TALL = 1;
function zoom(box = [0.4, 0.2, 0, 0], pic) {
  const [x, y, w, h] = box;
  const high = ZOOM * pic.h / pic.w;
  const at = (v, most) => Math.min(Math.max(v, 0), Math.max(most, 0));
  const left = at((x + w / 2) * ZOOM - 0.5, ZOOM - 1);
  const top = at((y + h / 2) * high - TALL / 2, high - TALL);
  return `--zx:${(-left * 100).toFixed(1)}%;--zy:${
    (-top * 100).toFixed(1)}%`;
}

function view(v, story, p, i) {
  const pic = shown(story, v.screen, p.lang);
  const marks = (v.marks?.[p.lang] ?? []).map((b) => within(b, pic.box));
  const line = story.lines?.[v.line]?.[p.lang] ?? '';
  const desk = v.device === 'desk';
  const picture = shot(pic, { alt: line, over: rings(marks),
    sizes: desk ? '(min-width: 64rem) 62vw, 240vw'
      : '(min-width: 64rem) 20vw, 80vw' });
  return `<figure class="sty-view sty-${desk ? 'wide' : 'mine'}"${desk
    ? ` style="${zoom(marks[0], pic)}"` : ''}><div class="sty-glass">${
    picture}</div><figcaption>${esc(line)}</figcaption></figure>`;
}

/** The switch and its panels. Where a label is missing in this language
 * there is no switch: every record stands, one under the other, so both
 * languages are shown the same screens. */
function switcher(story, p) {
  const names = story.records.map((r) => label(r.id, p.lang, p.words));
  const panels = story.records.map((r) => `<div class="sty-panel p-${
    r.id}">${r.views.map((v, i) => view(v, story, p, i)).join('\n')
  }</div>`).join('\n');
  if (!names.every(Boolean)) {
    return `<div class="sty-panels sty-all">\n${panels}\n</div>`;
  }
  const tabs = story.records.map((r, i) => `<label><input type="radio" `
    + `name="sty-rec" id="rec-${r.id}"${i ? '' : ' checked'}><span>${
      esc(names[i])}</span></label>`).join('');
  return `<div class="sty-switch">${tabs}</div>\n<div class="sty-panels">\n`
    + `${panels}\n</div>`;
}

/** `nodes`: the section's words; `intro`: a paragraph before them. */
export function records(nodes, story, p) {
  return `<section class="sty-sec sty-light sty-rec">\n<div class=`
    + `"sty-words">\n${tagOf(nodes[0])}\n<div>${nodes.slice(1)
      .map((n) => tagOf(n)).join('\n')}</div>\n</div>\n${
    switcher(story, p)}\n</section>`;
}
