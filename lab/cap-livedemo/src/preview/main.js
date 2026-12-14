import '../shared.css';
import './preview.css';
import { h } from '../lib/dom.js';
import { initLight, stagger } from '../lib/light.js';
import { isLite } from '../lib/motion.js';
import { SECTORS, STYLES, brandKit, monogram, handle } from './brand.js';

const state = { name: 'Sandline Café', sector: 'cafe', style: 'warm' };
const out = {};   // named nodes the preview writes into

/** Mixed-direction text: the name is isolated so Arabic and Latin
 * neighbours never reorder each other. */
function isolate(key, before, name, after = '') {
  const node = out[key];
  node.dir = 'ltr';
  node.replaceChildren(before, h('bdi', {}, name), after);
}

function text(key, tag = 'span', cls = '') {
  out[key] = h(tag, { dir: 'auto', class: cls });
  return out[key];
}

/** A drawn mark: monogram, stripes, ring, dots and solid tiles on a
 * 4x4 grid. Colours and radius come from the brand variables. */
function tiles(key) {
  const cell = (cls, ...kids) => h('i', { class: `tile ${cls}` }, ...kids);
  return h('div', { class: 'tiles', 'aria-hidden': 'true' },
    cell('mono', text(key)), cell('stripes'), cell('solid'), cell('ring'),
    cell('dots'), cell('deep'), cell('grad'));
}

function socialPost() {
  return h('figure', { class: 'post', 'aria-label': 'Social post preview' },
    h('div', { class: 'post-head' },
      h('div', { class: 'avatar' }, text('m1')), h('div', {},
        text('h1', 'strong'), h('small', {}, 'Sponsored · Dubai'))),
    h('div', { class: 'art' }, tiles('m3'),
      h('div', { class: 'art-copy' }, text('artName', 'b'),
        text('artTag', 'span'))),
    h('figcaption', {}, text('caption', 'p'), text('tags', 'small')));
}

function landing() {
  return h('div', { class: 'site', 'aria-label': 'Landing page preview' },
    h('div', { class: 'chrome' }, h('i'), h('i'), h('i'),
      h('span', {}, 'yourbrand.ae')),
    h('div', { class: 'site-body' },
      h('nav', {}, h('div', { class: 'logo' },
        h('span', { class: 'avatar sm' }, text('m2')), text('n2', 'b')),
      h('span', { class: 'links' }, ...['About', 'Services', 'Contact']
        .map((l) => h('span', {}, l))),
      text('navCta', 'span', 'btn small')),
      h('div', { class: 'hero' }, h('div', {},
        text('kicker', 'small'), text('headline', 'h2'),
        text('sub', 'p'), h('div', { class: 'row' },
          text('cta', 'span', 'btn'), h('span', { class: 'btn ghost' },
            'Talk to us'))),
      h('div', { class: 'hero-art' }, tiles('m4')))));
}

function update() {
  const name = state.name.trim() || 'Your Business';
  const kit = brandKit(state.name, state.sector, state.style);
  const mono = monogram(name);
  const { sector } = kit;
  const css = { '--main': kit.main, '--deep': kit.deep, '--soft': kit.soft,
    '--pop': kit.pop, '--on-main': kit.onMain, '--on-deep': kit.onDeep,
    '--on-soft': kit.onSoft, '--on-pop': kit.onPop,
    '--radius-b': `${kit.st.radius}px`, '--face': kit.st.font,
    '--wt': kit.st.weight };
  for (const [k, v] of Object.entries(css)) stage.style.setProperty(k, v);
  const set = (k, v) => { out[k].textContent = v; };
  ['m1', 'm2', 'm3', 'm4'].forEach((k) => set(k, mono));
  isolate('h1', '@', handle(name).slice(1));
  set('artName', name); set('artTag', sector.tag);
  isolate('caption', '', name, `: ${sector.post}`);
  set('tags', sector.tags.join(' '));
  set('n2', name); set('navCta', sector.cta); set('cta', sector.cta);
  isolate('kicker', '', name, ` · ${sector.label.toUpperCase()}`);
  set('headline', sector.tag);
  set('sub', `Everything you need from a ${sector.label.toLowerCase()}`
    + ', in one friendly place.');
  readout.textContent = `${kit.main} · contrast ${kit.ratio.toFixed(1)}:1`;
}

function choice(map, key, name) {
  const group = h('div', { role: 'radiogroup', 'aria-label': name,
    class: 'seg' });
  Object.entries(map).forEach(([id, v]) => {
    const b = h('button', { role: 'radio', class: 'seg-btn sweep',
      'aria-checked': String(state[key] === id), onclick: () => {
        state[key] = id;
        group.querySelectorAll('button').forEach((x) =>
          x.setAttribute('aria-checked', String(x === b)));
        update();
      } }, v.label);
    group.append(b);
  });
  return group;
}

const input = h('input', { id: 'biz', type: 'text', value: state.name,
  maxlength: 40, autocomplete: 'off', spellcheck: 'false',
  oninput: (e) => { state.name = e.target.value; update(); } });
const readout = h('output', { class: 'readout', 'aria-live': 'polite' });
const sample = (label, value) => h('button', {
  class: 'chip sweep', type: 'button',
  onclick: () => { input.value = value; state.name = value; update(); } },
label);
const stage = h('div', { class: 'stage' },
  h('div', { class: 'enter' }, socialPost()),
  h('div', { class: 'enter' }, landing()));

document.getElementById('app').append(
  h('div', { class: 'form ruled enter' },
    h('label', { for: 'biz' }, 'Business name'), input,
    h('div', { class: 'samples' }, 'Try:', sample('Palm & Pearl Clinic',
      'Palm & Pearl Clinic'), sample('واحة بلس', 'واحة بلس'),
    sample('Gulf Gym', 'Gulf Gym')),
    choice(SECTORS, 'sector', 'Sector'),
    choice(STYLES, 'style', 'Style'), readout),
  stage);
if (isLite()) document.documentElement.dataset.lite = '';
update();
stagger(document);
initLight();
