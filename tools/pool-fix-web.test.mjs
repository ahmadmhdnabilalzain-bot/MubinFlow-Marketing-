// FIX-WEB: a removed stale phrase must not come back into the website and
// SEO-GEO rule files. Each ban holds a planted copy that must be caught.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { nonEmpty } from './lib/non-empty.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const walk = (dir) => fs.readdirSync(path.join(ROOT, dir),
  { withFileTypes: true }).flatMap((e) => {
  const rel = path.join(dir, e.name);
  if (e.isDirectory()) return e.name === 'node_modules' ? [] : walk(rel);
  return rel.endsWith('.md') || rel.endsWith('.js') || rel.endsWith('.ts')
    ? [rel] : [];
});

/** Files under the dirs, minus the studied-site notes and sources. */
const files = (dirs, skip = /sources\.md$|\/bar\/|\/w3\/|teardown/) => dirs
  .flatMap(walk).filter((f) => !skip.test(f));

/** The files whose text matches the stale phrase. */
export const hits = (list, re, read = rd) => list
  .filter((f) => re.test(read(f)));

const WEB = ['skills/web-developer', 'skills/website-guide'];
const SEO = ['skills/seo-specialist', 'skills/ai-search'];
const STD = ['docs/standards/seo-geo-bans.md',
  'docs/standards/seo-geo-answer-blocks.md',
  'skills/industry-playbooks/website-order.md'];

const BANS = [
  ['smooth-scroll library in a starter', WEB, /from 'lenis'|new Lenis/],
  ['UAE Arabic as the register', [...SEO, ...STD], /\bUAE Arabic\b/],
  ['Telr first', WEB, /Telr first/],
  ['VAT-inclusive wording', [...WEB, 'skills/design-foundations'],
    /VAT-inclusive/],
  ['fixed AED price for a website', WEB, /fixed AED 2,000/],
  ['three-reader panel', [...WEB, ...SEO], /three-reader panel/],
  ['person releases the site', STD, /Only a person releases/],
  ['watermarked preview', STD, /is a watermarked preview/],
  ['ask the lead and stop', WEB, /Ask the lead or the orchestrator/],
  ['GOV.UK as a yardstick', ['skills/design-foundations'], /GOV\.UK/],
  ['other generators taught', WEB, /FLUX\.2|Stable Diffusion 3\.5/],
  ['llms.txt not made', SEO, /Why not llms\.txt/],
  ['headline of 6 to 12 words', WEB, /Headline\*\*: 6 to 12 words/],
  ['host edits DNS', WEB, /Ask for the narrowest access/],
];

for (const [name, dirs, re] of BANS) {
  test(`stale phrase stays out: ${name}`, () => {
    const list = dirs.flatMap((d) => (d.endsWith('.md') ? [d]
      : files([d])));
    const bad = hits(list, re);
    assert.deepEqual(bad, [], `${name} came back in ${bad.join(', ')}`);
  });
}

test('a planted copy of every stale phrase is caught', () => {
  const planted = {
    'smooth-scroll library in a starter': "import Lenis from 'lenis'",
    'UAE Arabic as the register': 'Arabic copy is UAE Arabic.',
    'Telr first': 'Payment gateway: Telr first',
    'VAT-inclusive wording': 'show VAT-inclusive AED',
    'fixed AED price for a website': 'Price is the fixed AED 2,000',
    'three-reader panel': 'and the three-reader panel',
    'person releases the site': 'Only a person releases the site live.',
    'watermarked preview': 'is a watermarked preview',
    'ask the lead and stop': 'Ask the lead or the orchestrator',
    'GOV.UK as a yardstick': 'GOV.UK units 0 to 9',
    'other generators taught': 'FLUX.2 [klein]',
    'llms.txt not made': 'Why not llms.txt: Google ignores it.',
    'headline of 6 to 12 words': '**Headline**: 6 to 12 words',
    'host edits DNS': '1. **Ask for the narrowest access**',
  };
  for (const [name, , re] of BANS) {
    assert.equal(hits(['x'], re, () => planted[name]).length, 1, name);
  }
});

test('the website order carries the order rules it cites', () => {
  const s = rd('skills/industry-playbooks/website-order.md');
  for (const id of ['4qh', '4re', '4rp', '4rq', '4rf', '4rg', '4rm', '4yc',
    '4rk', '4rl', '4rr', '4rs', '4rx', '4nf', '4qt', '4rz', '4tj', '4tk',
    '4ti', '4pj', '4ph', '4pi', '4lz', '4ls', '4py', '4qg', '4qf']) {
    assert.ok(s.includes(id), `website-order.md lacks ${id}`);
  }
});

test('the SEO pack names the rivals and the bar', () => {
  assert.match(rd('skills/seo-specialist/SKILL.md'), /the-bar-to-beat/);
  assert.match(rd('skills/seo-specialist/frameworks/the-bar-to-beat.md'),
    /seosherpa\.com[\s\S]*mutant\.ae/);
});

test('no starter depends on a smooth-scroll library', () => {
  const dir = 'skills/web-developer/templates';
  for (const d of nonEmpty(fs.readdirSync(path.join(ROOT, dir)))) {
    const pj = path.join(dir, d, 'package.json');
    if (fs.existsSync(path.join(ROOT, pj))) {
      assert.ok(!/lenis/i.test(rd(pj)), `${pj} names lenis`);
    }
  }
});
