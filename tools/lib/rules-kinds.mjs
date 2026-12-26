// Which of W-POOL's subjects (the five services' and the shared craft)
// a rule bears on (LEDGER 4tt to 4tv):
// `kinds` on every register row. Several allowed; all six when it binds
// every service. Pure: a path or a row's tags in, a list of kinds out.
export const SERVICES = ['website', 'logo-and-identity', 'social-content',
  'seo-geo', 'social-campaigns', 'pictures-and-video'];

const ROLE = {
  'web-developer': ['website'], 'web-library': ['website'],
  'website-guide': ['website'], 'cro-specialist': ['website'],
  'seo-specialist': ['seo-geo'], 'ai-search': ['seo-geo'],
  'logo-designer': ['logo-and-identity'],
  'business-kit': ['logo-and-identity'],
  'social-media-manager': ['social-content'],
  'community': ['social-content', 'social-campaigns'],
  'social-listening': ['social-content', 'social-campaigns'],
  'ppc-specialist': ['social-campaigns'],
  'performance-lead': ['social-campaigns'],
  zernio: ['social-campaigns'],
  'film-editor': ['pictures-and-video'],
  'film-producer': ['pictures-and-video'],
  'motion-design': ['pictures-and-video'], 'sound-design':
    ['pictures-and-video'], blender: ['pictures-and-video'],
  compositing: ['pictures-and-video'], 'colour-grading': ['pictures-and-video'],
  'video-editing': ['pictures-and-video'], 'video-production':
    ['pictures-and-video'],
  elevenlabs: ['pictures-and-video'], 'generation-specialist':
    ['social-content', 'pictures-and-video'],
  'media-generation': ['social-content', 'pictures-and-video'],
  copywriter: ['website', 'social-content', 'seo-geo'],
};

/** Kinds of a file by its path. */
export function kindsOfPath(file) {
  const m = /^(?:skills|agents|evals)\/([^/.]+)/.exec(file);
  if (m && ROLE[m[1]]) return ROLE[m[1]];
  if (/logo|card|identity|brand-kit/i.test(file)) return ['logo-and-identity'];
  if (/seo|geo|llms/i.test(file)) return ['seo-geo'];
  if (/website|web-|site/i.test(file)) return ['website'];
  return SERVICES;
}

/** Kinds of a register row, from its applies-to tags. */
export function kindsOfTags(tags) {
  const k = new Set();
  const add = (...l) => l.forEach((x) => k.add(x));
  for (const t of tags) {
    if (t === 'page') add('website');
    if (t === 'picture' || t === '3D') {
      add('social-content', 'social-campaigns', 'pictures-and-video');
    }
    if (t === 'logo' || t === 'card') add('logo-and-identity');
    if (t === 'seo') add('seo-geo');
  }
  return k.size ? SERVICES.filter((s) => k.has(s)) : SERVICES;
}

/** A kinds list as one short string: "all", "all-but:<names>" for five
 * or four, else the names. `expandKinds` reads it back. */
export function packKinds(list) {
  if (list.length === SERVICES.length) return 'all';
  if (list.length >= SERVICES.length - 2) {
    return `all-but:${SERVICES.filter((s) => !list.includes(s)).join(' ')}`;
  }
  return list.join(' ');
}

const known = (ids) => {
  const bad = ids.filter((i) => !SERVICES.includes(i));
  if (bad.length) throw new Error(`unknown subject id: ${bad.join(', ')}`);
  return ids;
};

export function expandKinds(s) {
  if (s === 'all') return [...SERVICES];
  if (s.startsWith('all-but:')) {
    const out = known(s.slice(8).split(' '));
    return SERVICES.filter((x) => !out.includes(x));
  }
  return known(s.split(' '));
}
