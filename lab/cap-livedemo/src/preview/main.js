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

/** Product card for the hero: real rows, one selected, one action. */
function uiCard() {
  out.uiList = h('ul', { class: 'ui-list' });
  return h('div', { class: 'hero-art uicard',
    'aria-label': 'Sample booking card' },
  text('uiTitle', 'h4'), out.uiList, text('uiBtn', 'span', 'btn'));
}

function socialPost() {
  return h('figure', { class: 'post', 'aria-label': 'Social post preview' },
    h('div', { class: 'post-head' },
      h('div', { class: 'avatar' }, text('m1')), h('div', {},
        text('h1', 'strong'), h('small', {}, 'Sponsored · Dubai'))),
    h('div', { class: 'art' },
      h('div', { class: 'art-top' }, text('artName', 'b'),
        text('artSector', 'small')),
      text('artHead', 'h3'),
      h('div', { class: 'art-foot' }, text('artOffer', 'span'),
        text('artCta', 'span', 'btn small'))),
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
      uiCard())));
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
  ['m1', 'm2'].forEach((k) => set(k, mono));
  isolate('h1', '@', handle(name).slice(1));
  set('artName', name); set('artHead', sector.head);
  set('artSector', sector.label); set('artOffer', sector.offer);
  set('artCta', sector.cta);
  isolate('caption', '', name, `: ${sector.post}`);
  set('tags', sector.tags.join(' '));
  set('n2', name); set('navCta', sector.cta); set('cta', sector.cta);
  isolate('kicker', '', name, ` · ${sector.label.toUpperCase()}`);
  set('headline', sector.head);
  fillUi(sector);
  set('sub', sector.sub);
  readout.textContent = `${kit.main} · contrast ${kit.ratio.toFixed(1)}:1`;
}

function fillUi(sector) {
  set0('uiTitle', sector.ui[0]); set0('uiBtn', sector.btn);
  out.uiList.replaceChildren(...sector.ui[1].map(([a, b], i) =>
    h('li', { class: i === 1 ? 'sel' : '' }, h('span', {}, a),
      h('b', {}, b))));
}
const set0 = (k, v) => { out[k].textContent = v; };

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
