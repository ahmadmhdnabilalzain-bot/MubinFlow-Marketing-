// Guards the floor additions of LEDGER 4mh (w-floor-c): three kept
// sites per sector, each studied on every point of LEDGER 4mi, a floor
// of three to six criteria, and never one of the owner's 47 sites.
// FLOOR_ADDED_ROOT lets a test run on a copy with a planted fault.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.FLOOR_ADDED_ROOT || path.join(here, '..');
const DIR = path.join(ROOT, 'skills/web-developer/library/floor');
const CANDIDATES = path.join(ROOT, 'lab/w-floor-c/candidates.json');
export const SECTORS = ['beauty-salons', 'fitness-wellness',
  'hotels-hospitality', 'travel-tourism', 'education', 'automotive',
  'home-services'];
// Hosts of the owner's 47 (LEDGER 4mg); ours must never be one.
const OWNER = ['granola', 'baseten', 'voiceflow', 'harvey', 'glean',
  'clay.com', 'linear.app', 'decagon', 'sierra.ai', 'lindy', 'relevanceai',
  'dust.tt', 'langchain', 'raycast', 'ouraring', 'polene-paris',
  'arcteryx', 'unimaticwatches', 'aardvarkbookclub', 'meritbeauty',
  'gorgias', 'daydream.ing', 'deltacafes', 'casamalka', 'und-ny',
  'thunderbuns', 'finedinemenu', 'nothing.tech', 'daylight.computer',
  'shift5', 'seasats', 'attio', 'cal.com', 'alhlaw', 'podhurst',
  'bicklawllp', 'onemedical', 'asktia', 'parsleyhealth', 'mavenclinic',
  'nm.org', 'compass.com', 'agentfrank', 'c2montreal', 'awwwards.com'];
const FIELDS = ['Kind', 'Kept because', 'First screen and order', 'Type',
  'Colour', 'Layout and grid', 'Navigation and menus',
  'Imagery and art', 'Motion', 'Interaction',
  'Content clarity and proof', 'Speed', 'Phone',
  'The floor from this site', 'Never take', 'Honest grade'];

const read = (f) => fs.readFileSync(f, 'utf8');
const sectorFile = (s) => path.join(DIR, `added-${s}.md`);

export function sections(md) {
  const parts = md.split(/^### /m).slice(1);
  return parts.map((p) => ({ head: p.split('\n')[0], body: p }));
}

export function floorItems(md) {
  const m = md.match(/^## The floor for [^\n]*\n([\s\S]*?)^## /m);
  assert.ok(m, 'no "The floor for" section');
  return (m[1].match(/^\d+\. /gm) || []).length;
}

test('candidates.json: shape, short reasons, three kept per sector', () => {
  const c = JSON.parse(read(CANDIDATES));
  for (const e of c) {
    assert.ok(SECTORS.includes(e.sector), `sector ${e.sector}`);
    assert.match(e.url, /^https:\/\//);
    assert.equal(typeof e.kept, 'boolean');
    assert.ok(e.why && e.why.length <= 60, `why of ${e.url}`);
  }
  for (const s of SECTORS) {
    const kept = c.filter((e) => e.sector === s && e.kept);
    assert.equal(kept.length, 3, `${s} keeps ${kept.length}`);
    assert.ok(c.filter((e) => e.sector === s).length >= 5, `${s} <5`);
  }
});

test('no kept or dropped site is one of the owner\'s 47', () => {
  for (const e of JSON.parse(read(CANDIDATES))) {
    const hit = OWNER.find((o) => e.url.includes(o));
    assert.equal(hit, undefined, `${e.url} is the owner's ${hit}`);
  }
});

test('each sector file studies its three kept sites on every point', () => {
  const c = JSON.parse(read(CANDIDATES));
  for (const s of SECTORS) {
    const md = read(sectorFile(s));
    const sites = sections(md);
    assert.equal(sites.length, 3, `${s} has ${sites.length} sites`);
    for (const f of FIELDS) {
      for (const x of sites) {
        assert.ok(x.body.includes(`- ${f}:`), `${s}/${x.head}: no ${f}`);
      }
    }
    for (const e of c.filter((e) => e.sector === s && e.kept)) {
      const host = new URL(e.url).host.replace(/^www\./, '');
      assert.ok(sites.some((x) => x.head.includes(`(${host})`)), host);
    }
  }
});

test('each sector floor lists three to six criteria', () => {
  for (const s of SECTORS) {
    const n = floorItems(read(sectorFile(s)));
    assert.ok(n >= 3 && n <= 6, `${s} floor has ${n}`);
  }
});

test('every kept site has a measured speed line', () => {
  for (const s of SECTORS) {
    for (const x of sections(read(sectorFile(s)))) {
      assert.match(x.body, /largest\s+paint \d+\.\d s/, `${s}/${x.head}`);
    }
  }
});

test('sources file lists every candidate once, with its verdict', () => {
  const src = read(path.join(DIR, 'added-sources-c.md'));
  for (const e of JSON.parse(read(CANDIDATES))) {
    const re = new RegExp(`- ${e.url.replace(/[.]/g, '\\.')} \\(\\d{4}-`
      + `\\d\\d-\\d\\d\\): ${e.kept ? 'kept' : 'dropped'}\\.`);
    assert.match(src, re, e.url);
  }
});

test('no picture of theirs is committed', () => {
  const files = fs.readdirSync(DIR);
  assert.deepEqual(files.filter((f) => /\.(png|jpe?g|gif|webp|svg)$/i
    .test(f)), []);
  for (const f of files.filter((n) => n.startsWith('added-'))) {
    assert.doesNotMatch(read(path.join(DIR, f)), /!\[[^\]]*\]\(/, f);
  }
});
