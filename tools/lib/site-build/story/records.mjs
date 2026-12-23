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
const FITS = 0.92;
/** The style that brings `box` into a square window. A short value is
 * read close; a long row is shown smaller and, where it still does not
 * fit, from the side the language is read from. */
export function zoom(box = [0.4, 0.2, 0, 0], pic, rtl = false) {
  const [x, y, w, h] = box;
  // never so far out that the window is left empty below the screen
  const z = Math.max(Math.min(ZOOM, FITS / w), TALL * pic.w / pic.h, 1);
  const high = z * pic.h / pic.w;
  const at = (v, most) => Math.min(Math.max(v, 0), Math.max(most, 0));
  const start = rtl ? (x + w + 0.02) * z - 1 : (x - 0.02) * z;
  const left = at(w * z > FITS ? start : (x + w / 2) * z - 0.5, z - 1);
  const top = at((y + h / 2) * high - TALL / 2, high - TALL);
  return `--zw:${(z * 100).toFixed(0)}%;--zx:${(-left * 100).toFixed(1)
  }%;--zy:${(-top * 100).toFixed(1)}%`;
}

/** `quiet` holds the lines already under an earlier screen, when every
 * record is on show at once: the same sentence is not printed again. */
function view(v, story, p, quiet) {
  const pic = shown(story, v.screen, p.lang);
  const marks = (v.marks?.[p.lang] ?? []).map((b) => within(b, pic.box));
  const line = story.lines?.[v.line]?.[p.lang] ?? '';
  const desk = v.device === 'desk';
  const picture = shot(pic, { alt: line, over: rings(marks),
    sizes: desk ? '(min-width: 64rem) 62vw, 240vw'
      : '(min-width: 64rem) 20vw, 80vw' });
  return `<figure class="sty-view sty-${desk ? 'wide' : 'mine'}"${desk
    ? ` style="${zoom(marks[0], pic,
      p.lang === 'ar')}"` : ''}><div class="sty-glass">${
    picture}</div>${caption(line, quiet)}</figure>`;
}

function caption(line, quiet) {
  if (quiet?.has(line)) return '';
  quiet?.add(line);
  return `<figcaption>${esc(line)}</figcaption>`;
}

/** The switch and its panels. Where a label is missing in this language
 * there is no switch: every record stands, one under the other, so both
 * languages are shown the same screens. */
function switcher(story, p) {
  const names = story.records.map((r) => label(r.id, p.lang, p.words));
  const quiet = names.every(Boolean) ? null : new Set();
  const panels = story.records.map((r) => `<div class="sty-panel p-${
    r.id}">${r.views.map((v) => view(v, story, p, quiet)).join('\n')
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
