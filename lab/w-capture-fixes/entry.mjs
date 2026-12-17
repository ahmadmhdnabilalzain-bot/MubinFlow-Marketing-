// Composes one reference's entry for org/visual-evidence.json from what
// the capture tool and the probe read (facts, not opinions), as the
// 15 aspects of LEDGER 4nu. `pic` maps names to picture paths.
import { wrap } from './wrap.mjs';

const px = (n) => `${Math.round(n)} px`;
const list = (a, n = 6) => a.slice(0, n).join(', ');
const heading = (v) => v.sections.find((s) => s.heading)?.heading ?? '';

function copy(m, pic) {
  const d = m.home.views[0];
  const hero = d.sections.find((s) => s.role === 'hero') ?? d.sections[0];
  const next = d.sections.filter((s) => s.heading && s !== hero)
    .slice(0, 3).map((s) => `"${s.heading.slice(0, 48)}"`);
  const btn = [...(hero?.links ?? []), ...(hero?.buttons ?? [])
    .map((t) => ({ text: t }))].map((x) => x.text).find((t) => t);
  return { pictures: [pic.home.d1, pic.other?.d1].filter(Boolean),
    notes: [wrap(`Home headline: "${(hero?.heading ?? heading(d))
      .slice(0, 70)}".`), btn ? wrap(`First button reads "${btn}".`)
      : 'No button in the first block.',
    wrap(`Next section headings: ${next.join('; ') || 'none'}.`)] };
}

function imagery(m, pic) {
  const f = m.facts.desktop;
  const hero = m.home.views[0].sections.find((s) => s.role === 'hero');
  const img = hero?.images?.length ?? 0;
  return { pictures: [pic.home.d1, pic.home.df],
    notes: [wrap(`Home carries ${f.images} images, ${f.videos} videos and `
      + `${f.canvas} canvas elements.`),
    wrap(`The first block holds ${img} image(s); first-screen colours `
      + `${list(m.home.views[0].firstScreenColours.map((c) => c.hex), 3)}.`)] };
}

function type(m, pic) {
  const t = m.home.brand.font;
  return { pictures: [pic.home.d1],
    notes: [wrap(`Fonts in use: ${list(t.headings.families, 3)}; heading `
      + `sizes up to ${Math.max(...t.headings.sizes)} px.`),
    wrap(`Heading weights ${list(t.headings.weights)}; body weights `
      + `${list(t.body.weights)}; body sizes ${list(t.body.sizes, 4)} px.`)] };
}

function colour(m, pic) {
  const c = m.home.brand.colour;
  return { pictures: [pic.home.d1, pic.home.p1],
    notes: [wrap(`Page background ${c.background}, text ${c.text}, accent `
      + `${c.accent ?? 'none found'}.`),
    wrap(`Largest colours on the page: ${list(c.palette.map((p) => p.hex), 5)}`
      + '.')] };
}

function layout(m, pic) {
  const d = m.home.views[0];
  return { pictures: [pic.home.d1, pic.home.df],
    notes: [wrap(`Desktop home is ${px(d.pageHeightPx)} tall in `
      + `${d.sections.length} sections.`),
    wrap(`Section roles: ${list(d.sections.map((s) => s.role), 8)}.`)] };
}

function motion(m, pic, video) {
  const f = m.facts.desktop;
  return { pictures: [pic.home.d1],
    notes: [wrap(`${f.videos} video, ${f.canvas} canvas and ${f.transitions}`
      + ' animated links and buttons on the home page.'),
    'Scroll recorded on the home page; the file is kept.',
    ...(m.lite ? [wrap('Facts, menus and hover were read with video, audio and 3D '
      + 'drawing left out (heavy page), so canvas counts may read low.')]
      : [])], video };
}

function icons(m, pic) {
  const f = m.facts.desktop;
  return { pictures: [pic.home.df],
    notes: [wrap(`Home holds ${f.svg} inline vector graphics and `
      + `${f.smallImages} small images.`),
    `${f.iconFont} elements use an icon font.`] };
}

function texture(m, pic) {
  const f = m.facts.desktop;
  const rad = [...new Set(m.home.brand.buttons.map((b) => b.radius))];
  return { pictures: [pic.home.d1, pic.other?.d1 ?? pic.home.df],
    notes: [wrap(`Home uses ${f.shadows} elements with shadows, ${f.blurs} `
      + `with background blur and ${f.gradients} with gradients.`),
    wrap(`Grain or texture layers found: ${f.grain}. Button corners: `
      + `${list(rad.map((r) => `${r}px`)) || 'none'}.`)] };
}

function templates(m, pic) {
  const kinds = Object.keys(m.kinds);
  return { pictures: kinds.map((k) => pic[k]?.df ?? pic[k]?.d1)
    .filter(Boolean).slice(0, 3),
  notes: [wrap(`Page kinds captured with their own pictures: ${kinds
    .join(', ')}.`),
  `Home repeats a block of ${m.facts.desktop.repeatedBlock} sibling items.`] };
}

function menus(m, pic) {
  const f = m.facts;
  return { pictures: [pic.probe.menuClosed, pic.probe.footerD,
    pic.probe.footerP].filter(Boolean),
  notes: [wrap(`Header links include: ${list(f.desktop.nav, 8)}.`),
    wrap(`Desktop dropdown opened: ${f.desktopDropdown ? 'yes' : 'no '
      + 'dropdown found'}; phone menu button ${f.phoneMenu ? 'found'
      : 'not found (links stay visible)'}.`),
    'Footer pictures kept for desktop and phone.'] };
}

function interaction(m, pic) {
  const h = m.facts.hover, f = m.facts.focus;
  const changed = h ? Object.keys(h.after).filter(
    (k) => h.after[k] !== h.before[k]) : [];
  return { pictures: [pic.probe.hover ?? pic.home.d1],
    notes: [wrap(h ? `Hover on "${h.text}": ${changed.length
      ? `changes ${list(changed)}` : 'no visible change'}.`
      : 'No plain button found to hover.'),
    wrap(`${m.facts.desktop.transitions} links and buttons carry a `
      + `transition. Focus ring on first Tab stop: ${f?.visible ? 'yes'
      : 'not seen'}.`)] };
}

function forms(m, pic) {
  const fs = m.facts.desktop.forms;
  return { pictures: [pic.home.d1],
    notes: [wrap(`${fs.length} form(s) on the home page: ${fs.map(
      (x) => `${x.length} fields (${list(x, 3)})`).join('; ') || 'none'}.`),
    'Forms were read, never filled or sent.'] };
}

function arabic(m) {
  const f = m.facts.desktop;
  const ar = f.hreflang.find((h) => /^ar/i.test(h));
  if (!ar) return { absent: `No Arabic version offered; page language `
    + `is ${f.lang || 'not stated'}.` };
  return { absent: `An Arabic twin is declared (${ar}) but was not `
    + 'captured in this unit.' };
}

function speed(m, pic) {
  const s = m.home.measures;
  return { pictures: [pic.home.d1],
    notes: [wrap(`Home loaded in ${s.loadMs} ms, largest paint at `
      + `${s.lcpMs} ms, ${s.transferKb} KB moved.`),
    wrap(`Layout shift ${s.cls}; read on this machine, so a guide only.`)] };
}

function phone(m, pic) {
  const p = m.home.views[1];
  return { pictures: [pic.home.p1, pic.home.pf].concat(
    pic.probe.phoneMenu ? [pic.probe.phoneMenu] : []),
  notes: [wrap(`Phone home is ${px(p.pageHeightPx)} tall in `
    + `${p.sections.length} sections.`),
  wrap(`Phone menu: ${m.facts.phoneMenu ? 'a menu button opens a panel'
    : 'no menu button found'}.`)] };
}

export function aspects(m, pic, video) {
  const a = { copy: copy(m, pic), imagery: imagery(m, pic),
    type: type(m, pic), colour: colour(m, pic), layout: layout(m, pic),
    motion: motion(m, pic, video), icons: icons(m, pic),
    texture: texture(m, pic), templates: templates(m, pic),
    menus: menus(m, pic), interaction: interaction(m, pic),
    forms: forms(m, pic), arabic: arabic(m), speed: speed(m, pic),
    phone: phone(m, pic) };
  return a;
}
