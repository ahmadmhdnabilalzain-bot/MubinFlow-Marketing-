// The spec language of the rule maps (see rules-map-ui3.mjs): parse a
// spec into a row's check fields, and find each applies-to tag.
import { pieces } from './rules-register-parse.mjs';
import { REASONS } from './rules-map-reasons.mjs';

/** Targets of planned gates: a file that does not exist yet. The
 * register test fails once a file matching `where` appears, so a row
 * cannot stay "planned" after its gate is built. */
export const PLANNED = {
  // no gate yet for these items: the name is one nobody has built
  'logo-gates': { dir: 'tools/lib', re: /^logo-ban-more/ },
  'logo-tags': { dir: 'tools/lib', re: /^logo-ban-more/ },
  'card-gates': { dir: 'tools/lib', re: /^card-(bans|gates)/ },
  'nb3-route': { dir: 'tools/lib', re: /^nb3-route/ },
};

/** One spec string as the fields of a row. */
export function parseSpec(spec) {
  const [kind, rest] = [spec.slice(0, 1), spec.slice(2)];
  if (kind === 'e') return { check: 'code', evidence: rest.split(',') };
  if (kind === 'r') {
    const [reason, also] = rest.split('|');
    if (!REASONS[reason]) throw new Error(`no reason key: ${spec}`);
    return { check: 'review', reasonKey: reason,
      reason: pieces(REASONS[reason]),
      ...(also ? { also: also.split(',') } : {}) };
  }
  if (kind === 'x') {
    if (!PLANNED[rest]) throw new Error(`no planned target: ${spec}`);
    return { check: 'code', planned: rest };
  }
  if (rest.startsWith('planned:')) {
    return { check: 'pre-make', planned: rest.slice(8) };
  }
  const gate = rest.split(',');
  return { check: kind === 'c' ? 'code' : 'pre-make', gate };
}

const TAGS = [
  ['arabic', /arabic|rtl|tashkeel|nuqat|\bar\b/i],
  ['3D', /\b3d\b|webgl|blender|\bglb\b/i],
  ['picture', /image|photo|picture|render|illustration|raster|texture/i],
  ['logo', /\blogos?\b|wordmark|monogram/i],
  ['card', /business card|\bthe card\b/i],
  ['seo', /\bseo\b|\bgeo\b|crawl|sitemap|schema|llms|canonical/i],
  ['flow', /\bflow\b|\border\b|\bagent|\bbrief\b|\bworker/i],
  ['copy', /\bcopy\b|\bwords?\b|headline|wording|phrase|tone/i],
];

/** Applies-to tags: the source's own, then any the words add. */
export function appliesTo(base, words) {
  const set = new Set(base);
  for (const [tag, re] of TAGS) if (re.test(words)) set.add(tag);
  return [...set];
}
