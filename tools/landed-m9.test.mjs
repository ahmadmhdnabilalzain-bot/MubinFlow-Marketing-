// Checks that unit M9 landed (LEDGER 4gt, 4gw, 4gx): the compositor and
// generation-specialist library/m9 files, scripts, questions, index,
// Router items, sources and craft map lines. It tests only M9's own
// work: its own source ids, its own Router item, the size of SKILL.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = (p) => fs.readFileSync(p, 'utf8');

const UNITS = [{
  pack: 'compositor', qid: 'CM', lo: 10800, hi: 10817,
  methods: ['exr-aovs-cryptomatte', 'compositing-colour-viewing',
    'film-defects-repair', 'glow-bloom-flare', 'capture-to-comp',
    'comfyui-repair', 'tools-scripts-and-expressions',
    'tools-fusion-and-natron-notes', 'alternatives-rejected'],
  ran: ['exr-aovs-cryptomatte', 'compositing-colour-viewing',
    'film-defects-repair', 'glow-bloom-flare'],
  playbook: 'playbook-finish-pass',
  held: ['T03', 'T06', 'T36', 'T44', 'T55', 'T70', 'T71', 'T73', 'T74',
    'T77', 'T81'],
  map: 'compositor', scripts: ['exr-id'],
}, {
  pack: 'generation-specialist', qid: 'GM', lo: 10830, hi: 10843,
  methods: ['release-watch', 'sd-flux-workflows',
    'tools-outside-the-route', 'alternatives-in-the-plan'],
  ran: ['release-watch'],
  playbook: 'playbook-watch-and-plan',
  held: ['T29', 'T55', 'T65', 'T68'],
  map: 'generation-specialist', scripts: ['release-watch'],
}];

for (const u of UNITS) {
  const pk = (f) => read(`skills/${u.pack}/${f}`);
  const dir = `library/m9`;

  test(`${u.pack}: files inside the size and line limits`, () => {
    for (const n of [...u.methods, u.playbook, 'index']) {
      const lines = pk(`${dir}/${n}.md`).trimEnd().split('\n');
      assert.ok(lines.length <= 300, `${n} is ${lines.length} lines`);
      assert.ok(lines.every((l) => l.length <= 80), `${n} long line`);
    }
  });

  test(`${u.pack}: method files carry the 4gt and 4gx parts`, () => {
    for (const n of u.methods) {
      const t = pk(`${dir}/${n}.md`);
      assert.match(t, /^Verified: 2026-12-\d\d$/m, `${n} Verified`);
      assert.match(t, /^## Choosing$/m, `${n} Choosing`);
      assert.match(t, /does not fit|neither fits/i, n);
      assert.match(t, /Near alternative/, `${n} near alternative`);
    }
    for (const n of u.methods.filter((m) => !/^tools|^alternatives/.test(m))) {
      const t = pk(`${dir}/${n}.md`);
      assert.match(t, /Trap/, n);
    }
    for (const n of u.ran) {
      assert.match(pk(`${dir}/${n}.md`), /Ran here/, n);
    }
  });

  test(`${u.pack}: playbook has steps, gate, two worked examples`, () => {
    const t = pk(`${dir}/${u.playbook}.md`);
    assert.match(t, /^## Steps/m);
    assert.match(t, /^## Quality gate/m);
    assert.ok((t.match(/Worked example/g) || []).length >= 2);
    assert.match(t, /\(invented\)/);
    assert.match(t, /^## Rejected alternatives/m);
  });

  test(`${u.pack}: index, router, sources, questions, map`, () => {
    const idx = pk(`${dir}/index.md`);
    for (const n of [...u.methods, u.playbook]) {
      assert.ok(idx.includes(`(${n}.md)`), `${n} not in the index`);
    }
    assert.match(idx, /What this unit did not close/);
    const skill = pk('SKILL.md');
    assert.ok(skill.trimEnd().split('\n').length <= 250);
    assert.ok(skill.split('## Router')[1].includes('(library/m9/index.md)'));
    const src = pk('sources.md').split(/^## /m).filter((b) => /^S\d+/.test(b));
    const mine = src.filter((b) => {
      const id = Number(b.match(/^S(\d+)/)[1]);
      return id >= u.lo && id <= u.hi;
    });
    assert.ok(mine.length >= 10, `${mine.length} sources in range`);
    for (const b of mine) {
      for (const k of ['title', 'publisher', 'url', 'retrieved', 'tier',
        'supports']) assert.match(b, new RegExp(`^- ${k}:`, 'm'), b);
      assert.match(b, /retrieved: 2026-12-14/);
    }
    const qf = read(`evals/${u.pack}/m9-questions.md`);
    const heads = [...qf.matchAll(new RegExp(
      `^### ${u.qid}\\d+ \\((\\w+)\\)`, 'gm'))].map((m) => m[1]);
    assert.ok(heads.length >= 30, `${heads.length} questions`);
    assert.ok(heads.filter((h) => h !== 'core').length * 3 >= heads.length);
    assert.ok(heads.filter((h) => h === 'selection').length >= 6);
    assert.equal((qf.match(/^Expected answer:/gm) || []).length,
      heads.length);
    const map = read(`docs/assessment/craft-map/${u.map}.md`);
    for (const k of u.held) {
      const m = map.match(new RegExp(`- ${k} [^\\n]*: (\\w+)\\.`));
      assert.equal(m && m[1], 'HELD', k);
    }
    assert.match(map, /Filled in unit M9/);
    assert.match(map, /Held: (\d+)\. Thin: 0\. Missing: 0\./);
  });

  test(`${u.pack}: the script and its test exist with two cases each`, () => {
    for (const s of u.scripts) {
      assert.ok(fs.existsSync(`skills/${u.pack}/scripts/${s}.mjs`));
      const t = pk(`scripts/${s}.test.mjs`);
      assert.ok((t.match(/^test\(/gm) || []).length >= 4, s);
      assert.match(t, /edge/, s);
    }
  });

  test(`${u.pack}: no other country is named in the unit's files`, () => {
    const bad = new RegExp('\\b(' + ['Saudi', 'Qatar', 'Kuwait', 'Oman',
      'Bahrain', 'Egypt', 'India', 'America', 'Britain', 'Ofcom', 'FCC',
      'GDPR', 'London'].join('|') + ')\\b');
    const d = `skills/${u.pack}/library/m9`;
    for (const f of fs.readdirSync(d)) assert.doesNotMatch(read(`${d}/${f}`),
      bad, f);
  });
}

test('the key facts are in the files', () => {
  const c = (f) => read(`skills/compositor/library/m9/${f}`);
  const g = (f) => read(`skills/generation-specialist/library/m9/${f}`);
  for (const w of ['MurmurHash3', 'ZIPS', '65,504', 'manifest'])
    assert.ok(c('exr-aovs-cryptomatte.md').includes(w), w);
  for (const w of ['scene_linear', 'Raw', '0.349', 'un-tone-mapped'])
    assert.ok(c('compositing-colour-viewing.md').toLowerCase()
      .includes(w.toLowerCase()), w);
  for (const w of ['median', 'gradfun', '26 levels', 'playback only'])
    assert.ok(c('film-defects-repair.md').includes(w), w);
  for (const w of ['non-commercially', 'Apache', 'BSD'])
    assert.ok(c('capture-to-comp.md').includes(w), w);
  for (const w of ['guidance 0', '3.5', 'CFG', 'non-commercial'])
    assert.ok(g('sd-flux-workflows.md').includes(w), w);
  for (const w of ['2027-01-31', '2026-12-15', 'script'])
    assert.ok(g('release-watch.md').includes(w), w);
});
