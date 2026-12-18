// Helpers for build-rows.mjs: classify a HorizonX path, wrap long text,
// turn a probe into plain words, give licence and price by kind.
import { COLLECTION_FAMILY } from './holders.mjs';

const LANG = /^\/(de|es|fr|it|ja|ko|nl|pt-BR)(\/|$)/;
const MACHINE = /^\/(robots\.txt|sitemap\.xml|llms[a-z-]*\.txt|r\/registry\.json|\.well-known\/(mcp\.json|oauth-authorization-server))$/;
const LEGAL = /^\/(terms|privacy|cookies|dmca|licenses|creators\/terms)$/;

export function classify(p) {
  const [, a = '', b = ''] = p.split('?')[0].split('/');
  const one = (family, kind) => ({ family, kind, slug: b });
  if (LANG.test(p)) return one('other', 'language-version');
  if (p === '/') return one('other', 'home');
  if (['tools', 'textures', 'shaders', 'mockups'].includes(a)) {
    const fam = { tools: 'tool-editor', textures: 'texture',
      shaders: 'shader', mockups: 'mockup' }[a];
    return one(fam, !b ? 'index' : b === 'about' ? 'about' : 'editor');
  }
  if (a === 'collections') return collection(b);
  if (a === 'cursors' && b) return one('cursor', 'editor');
  if (MACHINE.test(p)) return one('agent-interface', 'machine-file');
  if (p === '/api/mcp') return one('agent-interface', 'mcp-endpoint');
  if (p === '/r') return one('agent-interface', 'registry-page');
  if (p === '/affiliate/apply') return one('other', 'affiliate');
  if (a === 'mcp') return one('agent-interface', b ? 'mcp-setup' : 'mcp');
  if (a === 'blog') return one('other', b ? 'article' : 'blog-index');
  if (a === 'compare') return one('other', b ? 'comparison' : 'index');
  if (a === 'resources') return one('docs', b ? 'guide' : 'index');
  if (LEGAL.test(p)) return one('docs', 'legal');
  const flat = {
    docs: ['docs', 'docs'], faqs: ['docs', 'faq'],
    'what-is-horizonx': ['docs', 'page'], 'about-us': ['docs', 'page'],
    vibecoding: ['docs', 'guide'], 'brand-facts': ['docs', 'facts'],
    'figma-plugin': ['agent-interface', 'figma-plugin'],
    'open-source': ['agent-interface', 'open-source'],
    '.well-known': ['agent-interface', 'api-catalog'],
    cursors: ['cursor', 'index'], 'orbs-studio': ['orb', 'editor'],
    'image-effects': ['image-effect', 'landing'],
    sounds: ['sound', 'index'], icons: ['icon', 'index'],
    logos: ['logo', b ? 'editor' : 'index'],
    'game-assets': ['game-asset', 'index'],
    '3d-environments': ['3d-site', 'index'],
    '3d-models': ['other', '3d-model-index'],
    'svg-to-3d': ['tool-editor', 'editor'],
    download: ['other', 'desktop-app'], pricing: ['other', 'pricing'],
    checkout: ['other', 'checkout'], login: ['other', 'sign-in'],
    creators: ['other', 'creator-programme'],
    community: ['other', 'community'],
  };
  const f = flat[a];
  if (f) return one(f[0], f[1]);
  return one('other', 'site-page');
}

function collection(slug) {
  const s = { slug, kind: 'collection' };
  if (!slug) return { ...s, family: 'other', kind: 'collection-index' };
  if (COLLECTION_FAMILY[slug]) return { ...s, family: COLLECTION_FAMILY[slug] };
  if (/sound|voice|alarm/.test(slug)) return { ...s, family: 'sound' };
  if (/3d-models$/.test(slug)) return { ...s, family: 'other',
    kind: 'collection-3d-model' };
  if (/template/.test(slug)) return { ...s, family: 'template' };
  if (/(buttons|cards|forms|sliders|tooltips|navigation|loaders|inputs|radios|checkboxes|controls|interactions|animations)/
    .test(slug)) return { ...s, family: 'component' };
  return { ...s, family: 'other' };
}

/** Long text as short lines; short text stays a string. */
export function wrap(text, width = 58) {
  const t = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (t.length <= width) return t;
  const out = []; let cur = '';
  for (const w of t.split(' ')) {
    if (cur && cur.length + w.length + 1 > width) { out.push(cur); cur = ''; }
    cur = cur ? `${cur} ${w}` : w;
    while (cur.length > width) { out.push(cur.slice(0, width)); cur = cur.slice(width); }
  }
  if (cur) out.push(cur);
  return out;
}

/** A long path or URL as pieces that join with no space. */
export function chunk(text, width = 52) {
  const t = String(text);
  if (t.length <= 56) return t;
  const out = [];
  for (let i = 0; i < t.length; i += width) out.push(t.slice(i, i + width));
  return out;
}

export const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}~` : s);

const plain = (t) => t.replace(/[^\u0000-\u024f\u2010-\u2027]/g, '?');

export function controlLine(c) {
  return plain(controlLine1(c));
}

function controlLine1(c) {
  const l = clip((c.label || c.kind).replace(/\s+/g, ' '), 30);
  if (c.kind === 'range' || c.kind === 'number') {
    return `${l}: ${c.kind} ${c.min}..${c.max} step ${c.step || 1} =${c.value}`;
  }
  if (c.options) return clip(`${l}: choice ${c.options.join('/')}`, 72);
  if (c.kind === 'color') return `${l}: colour ${c.value}`;
  if (c.kind === 'radio') return `${l}: option${c.checked ? ' (set)' : ''}`;
  if (c.kind === 'file') return `${l}: file upload`;
  return clip(`${l}: ${c.kind} ${c.value ?? ''}`.trim(), 72);
}

const lvl = (d) => (d > 0.05 ? 'clear' : d > 0.002 ? 'slight' : 'no');

/** What the preview does, from the pixel-change probe. */
export function behaviour(probe) {
  if (!probe?.ok || !probe.probe) return null;
  const q = probe.probe;
  const base = q.onLoadMotion;
  const rel = (d) => (d > base * 1.5 + 0.0015 ? lvl(d) : 'no');
  return {
    load: base > 0.002 ? 'preview animates by itself' : 'preview is still',
    hover: `${rel(q.hover)} change on pointer move`,
    click: `${rel(q.click)} change on click`,
    drag: `${rel(q.drag)} change on drag`,
  };
}

const NEEDS_PLAN = 'paid plan to export or download; browsing is free';
export function priceOf(row) {
  const { family: f, kind: k } = row;
  if (k === 'language-version' || k === 'home') return 'shows plan prices';
  if (f === 'logo') return 'free (SVG copy needs no account)';
  if (['article', 'guide', 'comparison', 'legal', 'faq', 'page', 'facts',
    'index', 'blog-index', 'about', 'docs', 'creator-programme',
    'community', 'open-source', 'site-page'].includes(k)) {
    return 'free to read';
  }
  if (k === 'pricing') return 'shows tiers: Starter, Pro, Max (paid)';
  if (k === 'figma-plugin' || k === 'desktop-app') {
    return 'free to install; content uses the paid plan limits';
  }
  if (k === 'mcp' || k === 'mcp-setup') return 'needs an active membership';
  if (['editor', 'landing'].includes(k)) {
    return 'free to open and tune; export needs a paid plan';
  }
  return NEEDS_PLAN;
}

export function licenceOf(row) {
  const { family: f, kind: k } = row;
  if (k === 'legal') return 'the page is the licence text';
  if (f === 'sound' || k.includes('3d-model')) {
    return 'CC0 1.0 (/brand-facts)';
  }
  if (f === 'icon') return 'authors\' open-source licences, in the download';
  if (f === 'logo') return 'free placeholder licence (/brand-facts)';
  if (['tool-editor', 'texture', 'shader', 'mockup', 'cursor', 'orb',
    'template', 'section', 'component', 'design-system', 'dashboard',
    'ui-kit', '3d-site', 'game-asset', 'image-effect'].includes(f)) {
    return 'HorizonX commercial licence (/brand-facts); no resale';
  }
  return 'not shown on the page';
}
