// Pages for the style and scene gaps (W-GAP-LIB-STYLE): each page is
// written as an order's draft would write it, with mounts of the block
// catalogue, and goes through the order's own build step (assemble).
// The words are neutral stand-ins; no client, no price.
import { catalogue } from './web-mounts.mjs';

// Every list comes from the block catalogue, so a page can only name
// what an order can name; no TypeScript is loaded here.
const cat = () => catalogue();
const choice = (id, key) => cat().get(id).props.properties[key].enum;
export const NEW_SHADER_FAMILIES = ['particles', 'lines', 'ripples', 'waves'];
export const SCENE_FAMILIES = choice('env-scene', 'family');
/** The pages also shot with reduced motion: the story and one scene (a
 * family of the catalogue, or the proof asks for a page never built). */
export const REDUCED_PAGES = ['story', 'scene-skyline'];
export const STYLES = choice('style-system', 'style');
/** The shaders and looks a family block offers. */
export const shadersOf = (family) => choice(`shader-${family}`, 'shader');
export const looksOf = (family, shader) => choice(`shader-${family}`, 'look')
  .filter((l) => l.startsWith(`${shader}-`));
export const familyOfShader = (shader) => NEW_SHADER_FAMILIES.find(
  (f) => shadersOf(f).includes(shader));

const CSS = `body{margin:0;font:16px/1.6 system-ui,sans-serif}
main{display:block}.hero{min-height:70vh;display:grid;align-content:center;
padding-inline:6vw;padding-block:12vh}.hero h1{font-size:clamp(2rem,6vw,4rem);
line-height:1.05;margin-block:0 .4em}.hero p{max-inline-size:56ch;margin:0}
.strip{min-height:42vh;display:grid;align-content:end;padding:6vw}
.strip p{margin:0;font-size:.9rem;justify-self:start;color:#f4f6f8;
background:rgba(8,8,10,.6);padding:.4em .8em;border-radius:2px}
.on-scene{color:#f4f6f8;background:rgba(8,8,10,.55);padding:2rem;
max-inline-size:34rem;border-radius:4px}.on-scene .go{margin-block-start:1rem}
.list{display:grid;gap:.4rem;padding:0;margin-block:1.4rem 0;list-style:none}
a.go{display:inline-block;margin-block-start:1.4rem;padding:.7em 1.2em;
background:var(--mf-accent,#1f5a43);color:var(--mf-on-accent,#f6f1e6);
text-decoration:none;border-radius:var(--mf-r1,4px)}`;

const props = (o) => `data-mf-props='${JSON.stringify(o)}'`;
export const mount = (id, p, inner, extra = '') => `<div `
  + `data-mf-block="${id}" ${props(p)} ${extra}>${inner}</div>`;
export const page = (title, body, lang = 'en') => `<!doctype html>\n`
  + `<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head>`
  + `<meta charset="utf-8"><meta name="viewport" content="width=device-width,`
  + `initial-scale=1"><title>${title}</title><style>${CSS}</style></head>`
  + `<body><main>${body}</main></body></html>`;

const hero = (h, p) => `<section class="hero"><h1>${h}</h1><p>${p}</p>`
  + '<a class="go" href="#more">See how it works</a></section>';

/** One scene family behind a short headline. */
export const scenePage = (family) => page(`${family} scene`,
  mount('env-scene', { family, time: 'dusk', accent: '#2b3fff', seed: 3 },
    `<section class="hero"><div class="on-scene"><h1>Scene: ${family}</h1>`
    + '<p>A live three.js world sits behind these words and travels as '
    + 'the page scrolls.</p><a class="go" href="#more">See how it '
    + 'works</a></div></section>', 'style="min-height:100vh"'));

/** One new shader family: each of its shaders in its nth look (a page
 * may draw at most 8 blocks, so the looks go over three pages). */
export const shaderPage = (family, n = 0) => page(`${family} shaders`,
  shadersOf(family).map((sh) => {
    const look = looksOf(family, sh)[n];
    return mount(`shader-${family}`, { shader: sh, look },
      `<div class="strip"><p>${sh}: ${look}</p></div>`,
      'style="min-height:30vh"');
  }).join('\n'));

/** One style system: the words in its tokens, then its backdrop look.
 * `s` is { id, name, about, backdrop: { shader, look } | null }. */
export function stylePage(s) {
  const bd = s.backdrop;
  return page(s.name, mount('style-system', { style: s.id },
    hero(s.name, s.about) + '<ul class="list"><li>Type, colour, spacing '
    + 'and motion from one set.</li><li>Hairline icons, one accent.</li>'
    + '<li>Reads at AA in light and dark.</li></ul>')
  + (bd ? mount(`shader-${familyOfShader(bd.shader)}`,
    { shader: bd.shader, look: bd.look },
    `<div class="strip"><p>Backdrop: ${bd.look}</p></div>`,
    'style="min-height:36vh"') : ''));
}

export const FEATURES = [
  ['orders', 'Every order in one place', 'New orders, changes and '
    + 'questions land in a single list the whole team can see.'],
  ['pay', 'Pay the way people expect', 'Cash on delivery, card or '
    + 'bank link, chosen by the customer at the door or online.'],
  ['track', 'Know where it is', 'Each delivery shows its stage from '
    + 'packed to handed over.']];
const RATIO = [[1600, 1000], [1200, 1500], [1400, 1400]];

/** A feature story: a slot per feature, each filled with a file. */
export const storyPage = (files) => page('Feature story',
  mount('feature-story', { reveal: 'scroll' }, FEATURES.map(([id, h, b], i) =>
    `<section data-feature="${id}" class="fs-item"><div class="fs-words">`
    + `<h3>${h}</h3><p>${b}</p></div><figure class="fs-media" `
    + `data-slot="${id}"><img src="${files[i]}" alt="Stand-in picture for `
    + `${h.toLowerCase()}" width="${RATIO[i][0]}" height="${RATIO[i][1]}">`
    + '</figure></section>').join('\n'), 'style="padding-inline:6vw"'));
export const STORY_SIZES = RATIO;
