// Which of W-POOL's six services a rule bears on (LEDGER 4tt to 4tv):
// `kinds` on every register row. Several allowed; all six when it binds
// every service. Pure: a path or a row's tags in, a list of kinds out.
export const SERVICES = ['website', 'logo-and-identity', 'social-content',
  'seo-geo', 'social-campaigns', 'ugc-photo-video'];

const ROLE = {
  'web-developer': ['website'], 'web-library': ['website'],
  'website-guide': ['website'], 'cro-specialist': ['website'],
  'seo-specialist': ['seo-geo'], 'ai-search': ['seo-geo'],
  'logo-designer': ['logo-and-identity'],
  'business-kit-designer': ['logo-and-identity'],
  'social-media-manager': ['social-content'],
  'community-manager': ['social-content', 'social-campaigns'],
  'social-listening': ['social-content', 'social-campaigns'],
  'ppc-specialist': ['social-campaigns'],
  'performance-lead': ['social-campaigns'],
  'crm-email-specialist': ['social-campaigns'],
  'uae-media-buying': ['social-campaigns'], zernio: ['social-campaigns'],
  'out-of-home': ['social-campaigns'],
  'film-editor': ['ugc-photo-video'], 'film-producer': ['ugc-photo-video'],
  'motion-design': ['ugc-photo-video'], 'sound-designer':
    ['ugc-photo-video'], blender: ['ugc-photo-video'],
  compositor: ['ugc-photo-video'], colourist: ['ugc-photo-video'],
  'video-editing': ['ugc-photo-video'], 'video-production':
    ['ugc-photo-video'], higgsfield: ['ugc-photo-video'],
  elevenlabs: ['ugc-photo-video'], 'generation-specialist':
    ['social-content', 'ugc-photo-video'],
  'media-generation': ['social-content', 'ugc-photo-video'],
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
      add('social-content', 'social-campaigns', 'ugc-photo-video');
    }
    if (t === 'logo' || t === 'card') add('logo-and-identity');
    if (t === 'seo') add('seo-geo');
  }
  return k.size ? SERVICES.filter((s) => k.has(s)) : SERVICES;
}

/** A kinds list as one short string: "all", "all-but:<name>" for five,
 * else the names. `expandKinds` reads it back. */
export function packKinds(list) {
  if (list.length === SERVICES.length) return 'all';
  if (list.length === SERVICES.length - 1) {
    return `all-but:${SERVICES.find((s) => !list.includes(s))}`;
  }
  return list.join(' ');
}

export function expandKinds(s) {
  if (s === 'all') return [...SERVICES];
  if (s.startsWith('all-but:')) {
    return SERVICES.filter((x) => x !== s.slice(8));
  }
  return s.split(' ');
}
