// Guards the floor additions of LEDGER 4mh (w-floor-c): three kept
// sites per sector, each studied on every point of LEDGER 4mi, a floor
// of three to six criteria, and never one of the owner's 47 sites.
// FLOOR_ADDED_ROOT lets a test run on a copy with a planted fault.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { nonEmpty } from './lib/non-empty.mjs';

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
const sectorFile = (s) => path.join(DIR, `${s}.md`);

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
    for (const e of nonEmpty(c.filter((e) => e.sector === s && e.kept))) {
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

test('sources.md cites every kept site', () => {
  const src = read(path.join(ROOT, 'skills/web-developer/sources.md'));
  for (const e of
    nonEmpty(JSON.parse(read(CANDIDATES)).filter((x) => x.kept))) {
    assert.ok(src.includes(`- url: ${e.url}\n`), e.url);
  }
});

test('no picture of theirs is committed', () => {
  const files = fs.readdirSync(DIR);
  assert.deepEqual(files.filter((f) => /\.(png|jpe?g|gif|webp|svg)$/i
    .test(f)), []);
  for (const f of SECTORS.map((x) => `${x}.md`)) {
    assert.doesNotMatch(read(path.join(DIR, f)), /!\[[^\]]*\]\(/, f);
  }
});

// LEDGER 4mi: the ten points are one set in the studies (the fields of
// every sector file), the gate's criteria and the guidelines' points.
const list = (file, name) => {
  const src = read(path.join(ROOT, file));
  const m = new RegExp(`${name} = \\[([^\\]]*)\\]`).exec(src);
  assert.ok(m, `${name} not found in ${file}`);
  return [...m[1].matchAll(/"([a-z]+)"/g)].map((x) => x[1]);
};
// the study field of each point, and the guideline word that differs
const STUDY = { type: 'Type', colour: 'Colour', layout: 'Layout and grid',
  navigation: 'Navigation and menus', imagery: 'Imagery and art',
  motion: 'Motion', interaction: 'Interaction',
  clarity: 'Content clarity and proof', speed: 'Speed', phone: 'Phone' };
const SAME = { content: 'clarity' };

/** Problems in how three lists of the ten points line up. */
export function pointProblems(gate, guide, fields) {
  const out = [];
  if (gate.length !== 10) out.push(`the gate has ${gate.length} points`);
  for (const g of gate) {
    if (!fields.includes(STUDY[g])) out.push(`no study field for ${g}`);
  }
  for (const p of guide) {
    if (!gate.includes(SAME[p] ?? p)) out.push(`guideline point ${p} is `
      + 'not a criterion of the gate');
  }
  if (new Set(guide).size !== gate.length) out.push('the lists differ');
  return out;
}

test('4mi: studies, guidelines and the gate use all ten points', () => {
  const gate = list('packages/contract/src/marketing-floor-verdict.ts',
    'MARKETING_FLOOR_CRITERIA');
  const guide = list('packages/contract/src/marketing-floor-guidelines.ts',
    'MARKETING_FLOOR_POINTS');
  assert.deepEqual(pointProblems(gate, guide, FIELDS), []);
  assert.match(pointProblems(gate.slice(1), guide, FIELDS).join(),
    /gate has 9/);
  assert.match(pointProblems(gate, guide, FIELDS.filter((f) =>
    f !== 'Motion')).join(), /no study field for motion/);
  assert.match(pointProblems(gate, [...guide.slice(1), 'sound'], FIELDS)
    .join(), /guideline point sound/);
  for (const s of SECTORS) {
    const md = read(sectorFile(s));
    for (const f of Object.values(STUDY)) {
      assert.ok(md.includes(`- ${f}:`), `${s}: no ${f}`);
    }
  }
});

// LEDGER 4mh (partly): each missing sector has three kept sites, each
// with a measured load on file. That each passes the floor gate against
// the owner's median needs the paid judge seat on live captures and is
// not proved here: a dropped site is recorded, a kept one is measured.
test('4mh: three measured kept sites per missing sector', () => {
  const c = JSON.parse(read(CANDIDATES));
  const m = JSON.parse(read(path.join(ROOT,
    'lab/w-floor-c/measurements.json')));
  for (const s of SECTORS) {
    const kept = c.filter((e) => e.sector === s && e.kept);
    assert.equal(kept.length, 3, s);
    assert.equal(new Set(kept.map((e) => e.url)).size, 3, s);
    for (const e of kept) {
      const key = new URL(e.url).host.replace(/^www\./, '')
        .replace(/\./g, '_');
      assert.ok(m[key], `${e.url}: no measurement (${key})`);
      assert.equal(m[key].status, 200, e.url);
    }
  }
  assert.ok(c.some((e) => !e.kept), 'a site below the bar is dropped');
});

// LEDGER 4mh (the rest of its rule that code can hold): added sites only
// raise the bar and never replace the owner's 47; a sector with no floor
// of its own keeps the whole owner set as its floor. Whether each added
// site passes the floor gate against the owner's median needs the paid
// judge seat, so it is not proved here.
test('4mh: added sites never replace or enter the owner\'s floor set',
  async () => {
    const { register } = await import('tsx/esm/api');
    register();
    const c = await import('../packages/contract/src/index.ts');
    const hosts = c.MARKETING_FLOOR_SITES.map((s) => s.url);
    assert.equal(hosts.length, 48, 'the owner\'s 47 and HorizonX');
    for (const e of JSON.parse(read(CANDIDATES))) {
      const host = new URL(e.url).host.replace(/^www\./, '');
      assert.ok(!hosts.some((h) => h.includes(host)),
        `${host} is in the owner's set`);
    }
    for (const s of SECTORS) {
      const own = c.marketingFloorSectorOf(s);
      const floor = c.marketingFloorFor(s);
      if (own === null) assert.equal(floor.length, hosts.length, s);
      else assert.ok(floor.every((x) => x.sector === own
        || x.sector === null), s);
    }
    assert.ok(c.marketingFloorFor('software').length < hosts.length);
  });
