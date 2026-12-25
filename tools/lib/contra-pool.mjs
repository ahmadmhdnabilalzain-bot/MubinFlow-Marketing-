// Pool contradiction scanners (W-CONTRA). Each takes one text and
// returns the lines that contradict an owner rule in force, so a
// test can plant a fault and see it caught. Pure: no model.
import fs from 'node:fs';
import path from 'node:path';
import { ownerTermsFaults } from './owner-terms-gate.mjs';

export const ROOT = path.resolve(import.meta.dirname, '..', '..');
const SKIP = /(^|\/)(sources\.md|external|node_modules|document-shapes)(\/|$)/;

/** Every text file of the pool (packs, standards, org data) as
 * [relative path, text]. */
export function poolFiles(dirs = ['skills', 'docs/standards']) {
  const out = [];
  const walk = (rel) => {
    for (const e of fs.readdirSync(path.join(ROOT, rel),
      { withFileTypes: true })) {
      const r = `${rel}/${e.name}`;
      if (SKIP.test(r)) continue;
      if (e.isDirectory()) walk(r);
      else if (/\.(md|json)$/.test(e.name)) {
        out.push([r, fs.readFileSync(path.join(ROOT, r), 'utf8')]);
      }
    }
  };
  dirs.forEach(walk);
  return out;
}

const lines = (t) => String(t).split('\n');
const hits = (t, re) => lines(t).filter((l) => re.test(l));

// 4uc: one pass mark, 90. A number 80 or 85 beside "pass mark" that is
// not a percentage, a pixel size or a power figure is a second mark.
const NOT_UNIT = '(?!\\s?(?:%|per cent|percent|px|pixels|mm|Hz))';
const PASS_RE = new RegExp('pass(?:es)? (?:mark|only at|score)\\b[^.\\n]'
  + `{0,60}\\b(?:80|85)\\b${NOT_UNIT}|routine piece|total is at least`
  + ` (?:80|85)\\b|\\b90 for the leading piece|\\b(?:80|85) for `
  + 'the rest', 'i');
export const passMarkFaults = (t) => hits(t, PASS_RE);

// 4uc / 2: one scorecard. The ten-area weights and a second total
// are the old second bar.
const TEN_RE = new RegExp('objective and audience fit \\d+;|One hundred'
  + ' points|weight x mean|\\bPass mark \\d+ for', 'i');
export const secondScorecardFaults = (t) => hits(t, TEN_RE);
export const SIX_WEIGHTS = /hook 25, arc 20, brand 20/;

// 4qr: two rounds. One round sold, or one minor revision, is the
// old rule.
const ROUND_RE = new RegExp('one round is (?:sold|included)|round sold'
  + '|one minor revision|(?:sold|included)[^.\\n]{0,30}\\b(?:one|1) '
  + '(?:minor )?(?:revision|round)\\b|client review, one round'
  + '|take one round|locked after one round', 'i');
export const oneRoundFaults = (t) => hits(t, ROUND_RE);

// 4ry: silence approves a content piece after 48 hours, never for a
// regulated client; everything else is never approved by silence.
const SIL_RE = new RegExp('silence (?:is|counts as|taken as) approval'
  + '|silence approves (?:it|the|a)\\b|deemed approval|approved by '
  + 'silence|counts as approval|silence is an approval', 'i');
const CARVE = /regulated|never|not for|except|not live|no silence/i;
const NEVER_RE = /silence beyond[^.\n]*never "?approved/i;
/** A line that lets silence approve, with no carve-out in its stretch
 * of text (three lines either side), or the old "never" for content. */
export function silenceFaults(text) {
  const L = lines(text);
  const out = L.filter((l) => NEVER_RE.test(l));
  L.forEach((l, i) => {
    if (!SIL_RE.test(l)) return;
    const near = L.slice(Math.max(0, i - 3), i + 4).join(' ');
    if (!CARVE.test(near)) out.push(l);
  });
  return out;
}

// 4zm, 4ud, 4sg: pictures by Nano Banana 3, Flux 3.1 or Muse Image 2
// through fal only.
const PIC_RE = new RegExp('gpt[- ]?image|\\bimagen\\b|midjourney|ideogram'
  + '|seedream|firefly|recraft|dall[- ]?e|nano banana (?:2|pro)'
  + '|z-image|grok image|qwen[- ]image|soul (?:2|v2|cinema|cast|id|'
  + 'location)|marketing studio image|flux\\.2', 'i');
export const REF_BANNER = /Reference only\. Not a route/;
// Not a route: a licence or label fact, not a picture to order.
export const PIC_KEPT = {
  'skills/compositing/library/m9/comfyui-repair.md': 'licence of weights',
  'skills/compositing/library/h5/clean-plates-and-beauty.md':
    'licence of a model not to be used',
  'skills/graphic-designer/library/d78/vendor-reads.md':
    'platform labelling of generated pixels (a reading, not a route)',
  'skills/web-developer/library/craft/gpu-studio.md':
    'a source tag naming a model card',
};
export function pictureRouteFaults(text, file = '') {
  if (file.endsWith('sources.md') || PIC_KEPT[file]) return [];
  if (REF_BANNER.test(lines(text).slice(0, 12).join('\n'))) return [];
  return hits(text, PIC_RE);
}

// 4ru: no VAT line, rate or wording in anything we price or quote.
export const vatFaults = (t) => lines(t).filter(
  (l) => ownerTermsFaults(l, ['4ru']).length > 0);

// 4qr, 5ba: a website or logo includes two revision rounds; a social
// piece one free round. "One free revision" or "one free change" said
// of anything else is the old rule, unless it sits inside a verbatim
// owner quote (between quote marks), with the rule beside it.
const SOCIAL_RE = /\b5ba\b|social (?:post )?piece/i;
const WEB_ONE = new RegExp('(?:website|logo)s? (?:has|have|gets?|includes?|'
  + 'carr(?:y|ies)) one free round|one free round (?:on|for|of) (?:a|the|'
  + 'each) (?:website|logo)', 'i');
const FREE_RE = new RegExp('\\bone free (?:change|revision|round)|\\b'
  + '(?:your|its|the) free (?:change|revision)|free revision (?:is|of)'
  + '|one minor revision|only one revision', 'gi');
const quoted = (l, at) => (l.slice(0, at).match(/"/g) ?? []).length % 2 === 1;
export function oneFreeFaults(text) {
  return lines(text).filter((l) => [...l.matchAll(FREE_RE)]
    .some((m) => !quoted(l, m.index)
      && !SOCIAL_RE.test(l)
      && !(/free round/i.test(m[0]) && !WEB_ONE.test(l))));
}

/** The source of the packages and the web app, as [path, text]. */
export function codeFiles() {
  const out = [];
  const walk = (rel) => {
    for (const e of fs.readdirSync(path.join(ROOT, rel),
      { withFileTypes: true })) {
      const r = `${rel}/${e.name}`;
      if (/node_modules|\.next|\/tests?(\/|$)|dist/.test(r)) continue;
      if (r.endsWith('lib/contra-pool.mjs')) continue; // its own words
      if (e.isDirectory()) walk(r);
      else if (/\.(ts|tsx|mjs)$/.test(e.name) && !/\.test\./.test(e.name)) {
        out.push([r, fs.readFileSync(path.join(ROOT, r), 'utf8')]);
      }
    }
  };
  for (const d of fs.readdirSync(path.join(ROOT, 'packages'))) {
    if (fs.existsSync(path.join(ROOT, 'packages', d, 'src'))) {
      walk(`packages/${d}/src`);
    }
  }
  walk('apps/web/src'); walk('tools/lib');
  return out;
}
