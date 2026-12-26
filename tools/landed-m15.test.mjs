// Proves unit M15 (logo-designer and creative-director) landed.
// It checks only this unit's own files and ids (LEDGER 4gt, 4gw, 4gx).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkMaster } from
  '../skills/logo-designer/scripts/master-check.mjs';
import { checkLine } from
  '../skills/creative-director/scripts/copy-lines.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const read = (p) => fs.readFileSync(p, 'utf8');
const PACKS = {
  logo: {
    dir: 'skills/logo-designer', ids: [11400, 11418],
    qs: 'evals/logo-designer/m15-questions.md',
    map: 'docs/assessment/craft-map/logo-designer.md',
    frameworks: ['verbal-identity', 'imagery-direction', 'identity-history',
      'gulf-identity-cases', 'editable-masters-and-tools'],
    playbooks: ['playbook-edit-ready-master',
      'playbook-voice-and-image-rules'],
  },
  cd: {
    dir: 'skills/creative-director', ids: [11420, 11434],
    qs: 'evals/creative-director/m15-questions.md',
    map: 'docs/assessment/craft-map/creative-director.md',
    frameworks: ['copy-direction', 'design-and-whiteboard-tools',
      'review-and-annotation', 'asset-libraries-and-ai', 'route-choice'],
    playbooks: ['playbook-line-review', 'playbook-tools-and-asset-record',
      'playbook-route-for-brief'],
  },
};
const lib = (k) => `${PACKS[k].dir}/library/m15`;

test('1 every framework holds the bar: starting point, depart, trap', () => {
  for (const k of Object.keys(PACKS)) {
    for (const n of PACKS[k].frameworks) {
      const t = read(`${lib(k)}/${n}.md`);
      assert.match(t, /Verified: 2026-12-14/, n);
      assert.match(t, /^## Choosing/m, `${n} Choosing`);
      assert.match(t, /Starting point/i, `${n} starting point`);
      assert.match(t, /^## Depart/m, `${n} depart`);
      assert.match(t, /^## Traps/m, `${n} traps`);
      assert.match(t, /\(4gx\)/, `${n} why not`);
      assert.ok(t.trimEnd().split('\n').length < 300, n);
    }
  }
});

test('3 every playbook has trigger, steps, gate, invented example', () => {
  for (const k of Object.keys(PACKS)) {
    for (const n of PACKS[k].playbooks) {
      const t = read(`${lib(k)}/${n}.md`);
      assert.match(t, /^## Trigger$/m, n);
      assert.match(t, /^## Steps$/m, n);
      assert.match(t, /^## Quality gate$/m, n);
      assert.match(t, /^## Worked example/m, n);
      assert.match(t, /\(invented\)/, n);
      assert.match(t, /^## Choosing$/m, n);
    }
  }
});

test('1 sources in my range are listed with a read date and cited', () => {
  for (const k of Object.keys(PACKS)) {
    const [lo, hi] = PACKS[k].ids;
    const gone = k === 'cd' ? [11431, 11432, 11433] : []; // 4sg
    const src = read(`${PACKS[k].dir}/sources.md`);
    const body = [...PACKS[k].frameworks, ...PACKS[k].playbooks]
      .map((n) => read(`${lib(k)}/${n}.md`)).join('\n') + read(PACKS[k].qs);
    for (let i = lo; i <= hi; i++) {
      if (gone.includes(i)) continue;
      assert.match(src, new RegExp(`^## S${i}$`, 'm'), `S${i} listed`);
      assert.match(body, new RegExp(`S${i}\\b`), `S${i} cited`);
    }
    const block = src.slice(src.indexOf(`## S${lo}\n`));
    const reads = (block.match(/retrieved: 2026-12-14/g) || []).length;
    assert.ok(reads >= hi - lo + 1 - gone.length, `${k} read dates`);
  }
});

test('2 what was run is stated; paid tools need the owner', () => {
  const ed = read(`${lib('logo')}/editable-masters-and-tools.md`);
  assert.match(ed, /Run here/);
  assert.match(ed, /1031 bytes/);
  assert.match(ed, OWN);
  const cd = read(`${lib('cd')}/copy-direction.md`);
  assert.match(cd, /Run here/);
  assert.match(cd, /ratio 0\.40/);
  assert.match(read(`${lib('cd')}/review-and-annotation.md`),
    OWN);
  assert.match(read(`${lib('logo')}/index.md`), /What was run here/);
  assert.match(read(`${lib('cd')}/index.md`), /What was run here/);
});

test('no file claims clearance or registrability', () => {
  for (const k of Object.keys(PACKS)) {
    for (const n of [...PACKS[k].frameworks, ...PACKS[k].playbooks]) {
      const t = read(`${lib(k)}/${n}.md`);
      assert.doesNotMatch(t, /\b(is|are) (cleared|registrable|compliant)\b/i);
    }
  }
});

test('4 the scripts check what a senior checks, and have two tests', () => {
  const clean = '<svg viewBox="0 0 1 1"><path fill="#000"/></svg>';
  assert.equal(checkMaster(clean).ok, true);
  assert.equal(checkMaster(`${clean}<text>x</text>`).ok, false);
  assert.deepEqual(checkLine({ en: 'Order now', ar: 'اطلب الآن' }), []);
  assert.ok(checkLine({ en: 'The best', ar: 'أفضل' }).length > 0);
  for (const f of ['skills/logo-designer/scripts/master-check.test.mjs',
    'skills/creative-director/scripts/copy-lines.test.mjs']) {
    const t = read(f);
    assert.ok((t.match(/^test\(/gm) || []).length >= 2, f);
    assert.match(t, /edge/, f);
  }
});

test('5 at least 30 questions, a third expert, 8 selection', () => {
  for (const k of Object.keys(PACKS)) {
    const t = read(PACKS[k].qs);
    const all = (t.match(/^### M\d+/gm) || []).length;
    const expert = (t.match(/^### M\d+ \(expert\)/gm) || []).length;
    const sel = (t.match(/^### M\d+ \(selection\)/gm) || []).length;
    assert.ok(all >= 30, `${k} questions ${all}`);
    assert.ok(expert * 3 >= all, `${k} expert ${expert} of ${all}`);
    assert.ok(sel >= 8, `${k} selection ${sel}`);
    assert.ok(t.trimEnd().split('\n').length <= 300);
  }
});

test('6 index links every file; the Router has my item; cap holds', () => {
  for (const k of Object.keys(PACKS)) {
    const idx = read(`${lib(k)}/index.md`);
    for (const n of [...PACKS[k].frameworks, ...PACKS[k].playbooks]) {
      assert.ok(idx.includes(`(${n}.md)`), `index links ${n}`);
    }
    const skill = read(`${PACKS[k].dir}/SKILL.md`);
    assert.ok(skill.includes('library/m15/index.md'), 'router item');
    assert.ok(skill.trimEnd().split('\n').length <= 250);
  }
});

// Held lines cut with their pages (5di); headers keep the first counts.
const CUT = {
  logo: ['Sonic logos and audio identity',
    'Signage, vehicle and large-format application'],
  cd: ['Briefing creators and freelancers',
    'Media-neutral and integrated thinking',
    'Experiential, activation and event ideas',
    'Creative technology, interactive and installation',
    'Brand partnerships and sponsorship ideas',
    'Naming and brand architecture', 'Packaging direction',
    'Retail, in-store and environmental design direction',
    'Out-of-home and cinema creative',
    'Email, web and app creative direction',
    'Creator and influencer creative', 'Freelancers, studios and talent',
    'Creative department finance and capacity'],
};

test('8 the maps mark my topics held and the counts match the lines', () => {
  for (const k of Object.keys(PACKS)) {
    const m = read(PACKS[k].map);
    assert.ok((m.match(/Unit M15/g) || []).length >= 3, k);
    for (const n of PACKS[k].frameworks) {
      assert.ok(m.includes(`library/m15/${n}.md`), `${k} map ${n}`);
    }
    const g = (w) => Number(m.match(new RegExp(`- ${w}: (\\d+)`))[1]);
    assert.equal(g('Topics'), g('Held') + g('Thin') + g('Missing'));
    const tree = m.slice(m.indexOf('## The tree'),
      m.indexOf('## Tools a top practitioner'));
    const n = (w) => (tree.match(new RegExp(`: ${w}\\b`, 'g')) || []).length;
    const cut = CUT[k] ?? [];
    for (const t of cut) assert.ok(!tree.includes(`- ${t}`), `${k} ${t}`);
    assert.equal(n('held') + cut.length, g('Held'), `${k} held lines`);
    assert.equal(n('thin'), g('Thin'));
    assert.equal(n('missing'), g('Missing'));
  }
});
