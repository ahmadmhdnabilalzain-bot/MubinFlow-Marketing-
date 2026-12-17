// Family of one HorizonX /explore page, from what the page itself says.
// Families: template section component design-system dashboard ui-kit
// 3d-site texture shader mockup image-effect cursor orb sound icon logo
// game-asset tool-editor agent-interface docs other.
export function family(r) {
  const s = r.specs || {};
  const sub = s.Subcategory || '';
  const cat = s.Category || r.genre || '';
  const f = `${s.Format || ''}`;
  const slug = r.slug;
  if (sub === 'Sounds') return 'sound';
  if (['3D', 'Props', 'Environments', 'Weapons', 'Characters']
    .includes(sub) && /glTF|GLB/.test(f)) return 'game-asset';
  if (cat === 'Game Assets') return 'game-asset';
  if (/shader$/.test(slug) || /WebGL2/.test(f) && /shader/i.test(r.summary)
  ) return 'shader';
  if (cat !== 'Branding' && /cursor|hover-trail|pointer/.test(slug)) {
    return 'cursor';
  }
  if (/(^|-)orbs?(-|$)/.test(slug)) return 'orb';
  if (cat === '3D Environments') return '3d-site';
  if (cat === 'Design Systems') return 'design-system';
  if (cat === 'Branding') return 'logo';
  if (sub === 'Icons') return 'icon';
  if (sub === 'Imagery') return 'image-effect';
  if (sub === 'Videos') return 'other';
  if (/-kit$|ui-kit/.test(slug)) return 'ui-kit';
  if (sub === 'Dashboard') return 'dashboard';
  if (['Hero', 'Sections', 'Footers', 'Testimonials', 'Contact Us']
    .includes(sub)) return 'section';
  if (['Components', 'Cards', 'Login'].includes(sub)) return 'component';
  if (cat === 'Vibe coding') return sub === 'Simulators' ? '3d-site'
    : 'template';
  if (['Landing Pages', 'App Screens', 'SaaS', 'AI', 'E-commerce', 'Apps']
    .includes(sub)) return 'template';
  return 'other';
}

const WORDS = /hover|cursor|pointer|scroll|click|tap|drag|swipe|on load|loads|loading|intro|animat|reveal|loop|keyboard|touch|parallax|spin|rotate|orbit|play/i;

/** Sentences of the page's own text that say how the thing behaves. */
export function behaviours(r) {
  const text = [r.overview, ...r.highlights].join(' . ');
  const parts = text.split(/(?<=[.!?])\s+/).filter((x) => WORDS.test(x));
  const pick = (re) => parts.filter((x) => re.test(x)).slice(0, 3)
    .map((x) => x.trim().slice(0, 240)).join(' | ');
  const none = 'not described on the page';
  return {
    load: pick(/on load|loads|loading|intro|preload|plays|autoplay/i) || none,
    scroll: pick(/scroll|parallax/i) || none,
    hover: pick(/hover|cursor|pointer|trail/i) || none,
    click: pick(/click|tap|press|play|trigger/i) || none,
    drag: pick(/drag|swipe|orbit|rotate|spin/i) || none,
  };
}

const CTRL = /(\d+\s+(props|controls|settings|parameters|presets|sliders|variants|screens|states|components|icons|sections|colou?rways))|slider|range|knob|preset|palette|toggle|prop\b/i;

export function controls(r) {
  const text = [...r.highlights, r.overview].join(' . ');
  const hits = text.split(/(?<=[.!?])\s+|\s\.\s/).filter((x) =>
    CTRL.test(x)).slice(0, 3).map((x) => x.trim().slice(0, 240));
  return hits.length ? hits.join(' | ')
    : 'no editor or controls on the page';
}

export function price(r) {
  const perks = r.perks.join(' ');
  if (r.free === false) {
    return 'paid: membership, Premium (uses a premium download)';
  }
  if (/CC0/.test(perks + r.license.join(' '))) {
    return 'free licence: CC0; download shown as included with membership';
  }
  return 'paid: included with every membership';
}

export function licence(r) {
  const l = r.license.filter((x) => x.length < 120).slice(0, 5);
  return l.length ? l.join('; ') : 'not shown';
}
