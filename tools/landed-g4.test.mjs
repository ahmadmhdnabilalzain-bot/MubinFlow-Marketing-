// Checks that unit G4 landed (LEDGER 4gt, 4gw, 4gx): Arabic sector terms
// for the editor and sourced sector and culture readings for the reader.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { scan } from '../skills/arabic-editor/scripts/sector-claims-scan.mjs';

const PACKS = {
  'arabic-editor': {
    files: ['terms-finance', 'terms-health', 'terms-property-retail',
      'terms-technology', 'legal-notice-arabic', 'review-sector-copy',
      'sector-copy-reviews'],
    frameworks: ['terms-finance', 'terms-health', 'terms-property-retail',
      'terms-technology', 'legal-notice-arabic'],
    playbook: 'review-sector-copy',
  },
  'gulf-reader': {
    files: ['sector-word-lists-1', 'sector-word-lists-2',
      'heritage-and-identity', 'values-and-imagery',
      'islamic-calendar-tone', 'read-a-sector-line',
      'sector-and-culture-reads'],
    frameworks: ['sector-word-lists-1', 'sector-word-lists-2',
      'heritage-and-identity', 'values-and-imagery',
      'islamic-calendar-tone'],
    playbook: 'read-a-sector-line',
  },
};
const read = (p) => fs.readFileSync(p, 'utf8');
const lib = (pack, f) => `skills/${pack}/library/g4/${f}`;

test('every file exists, is dated, short and in the unit index', () => {
  for (const [pack, c] of Object.entries(PACKS)) {
    const index = read(lib(pack, 'index.md'));
    for (const f of c.files) {
      const text = read(lib(pack, `${f}.md`));
      assert.match(text, /^Verified: 2026-12-\d\d$/m, f);
      assert.ok(text.split('\n').length <= 300, `${f} length`);
      assert.ok(index.includes(`](${f}.md)`), `index names ${f}`);
    }
  }
});

test('each framework has a Choosing part and a no-compliance line', () => {
  for (const [pack, c] of Object.entries(PACKS)) {
    for (const f of c.frameworks) {
      const text = read(lib(pack, `${f}.md`));
      assert.match(text, /^## Choosing/m, `${pack}/${f}`);
      assert.match(text, /no compliance|claims no/i, `${pack}/${f}`);
      assert.match(text, /^## Worked/m, `${pack}/${f}`);
    }
  }
});

test('playbooks have a quality gate; examples name invented clients', () => {
  for (const c of Object.values(PACKS)) {
    const pb = read(lib(Object.keys(PACKS).find((k) => PACKS[k] === c),
      `${c.playbook}.md`));
    assert.match(pb, /^## Quality gate/m);
    assert.match(pb, /^## Steps/m);
  }
  const ex = read(lib('arabic-editor', 'sector-copy-reviews.md'));
  assert.ok((ex.match(/^## \d\./gm) || []).length >= 4);
  const ex2 = read(lib('gulf-reader', 'sector-and-culture-reads.md'));
  assert.ok((ex2.match(/^## \d\./gm) || []).length >= 4);
});

test('one router item per pack, SKILL.md within 250 lines', () => {
  for (const pack of Object.keys(PACKS)) {
    const text = read(`skills/${pack}/SKILL.md`);
    assert.equal(text.split('library/g4/index.md').length - 1, 1, pack);
    assert.ok(text.split('\n').length - 1 <= 250, `${pack} length`);
  }
});

test('sources S5900 and up are dated December 2026 and cited', () => {
  for (const pack of Object.keys(PACKS)) {
    const src = read(`skills/${pack}/sources.md`);
    const blocks = src.split(/^## /m).slice(1)
      .filter((b) => /^S59\d\d/.test(b));
    assert.ok(blocks.length >= 20, `${pack} has ${blocks.length}`);
    const text = Object.values(PACKS[pack].files)
      .map((f) => read(lib(pack, `${f}.md`))).join('\n');
    for (const b of blocks) {
      assert.match(b, /retrieved: 2026-12-\d\d/);
      assert.match(b, /url: https:\/\//);
      const id = b.match(/^(S59\d\d)/)[1];
      assert.ok(text.includes(`[${id}]`), `${pack} cites ${id}`);
    }
  }
});

test('the Map lines of every long file point at real headings', () => {
  for (const [pack, c] of Object.entries(PACKS)) {
    for (const f of c.frameworks) {
      const lines = read(lib(pack, `${f}.md`)).split('\n');
      const i = lines.indexOf('## Map');
      assert.ok(i > 0, `${f} has a Map`);
      let j = i + 1;
      const parts = [];
      while (j < lines.length && !lines[j].startsWith('## ')) {
        parts.push(lines[j++]);
      }
      const map = parts.join(' ').replace(/\s+/g, ' ');
      const item = /(?:^|; |- )(.+?), (?:line )?(\d+)(?=;|\.|$)/g;
      const pairs = [...map.matchAll(item)];
      assert.ok(pairs.length >= 4, `${f} map items`);
      for (const [, head, n] of pairs) {
        assert.equal(lines[Number(n) - 1],
          `## ${head.trim().replace(/^- /, '')}`, `${f} ${n}`);
      }
    }
  }
});

test('the claims scan is linked from the playbook and works', () => {
  const pb = read(lib('arabic-editor', 'review-sector-copy.md'));
  assert.match(pb, /sector-claims-scan\.mjs/);
  assert.ok(fs.existsSync(
    'skills/arabic-editor/scripts/sector-claims-scan.test.mjs'));
  const r = scan('علاج نهائي. الكمية محدودة جدًا');
  assert.deepEqual(r.hits.map((h) => h.id),
    ['health-cure', 'health-urgency']);
  assert.equal(scan('تمويل بفائدة').count, 0);
  assert.equal(scan('تمويل بفائدة', { islamic: true }).count, 1);
});

test('questions: 30 or more per agent, a third expert, 6+ selection', () => {
  for (const [pack] of Object.entries(PACKS)) {
    const dir = `evals/${pack}`;
    const files = fs.readdirSync(dir)
      .filter((f) => /^g4-questions(-\d+)?\.md$/.test(f));
    assert.ok(files.length >= 1);
    let n = 0; let expert = 0; let selection = 0;
    for (const f of files) {
      const t = read(path.join(dir, f));
      assert.ok(t.split('\n').length <= 300, `${f} length`);
      n += (t.match(/^### Q\d+$/gm) || []).length;
      expert += (t.match(/^Type: expert$/gm) || []).length;
      selection += (t.match(/^Type: selection$/gm) || []).length;
      assert.equal((t.match(/^Expected answer:/gm) || []).length,
        (t.match(/^### Q\d+$/gm) || []).length);
      for (const m of t.matchAll(/^File: `([^`]+)`/gm)) {
        assert.ok(fs.existsSync(`skills/${pack}/${m[1]}`), m[1]);
      }
    }
    assert.ok(n >= 30, `${pack} has ${n}`);
    assert.ok(expert * 3 >= n, `${pack} expert ${expert} of ${n}`);
    assert.ok(selection >= 6, `${pack} selection ${selection}`);
  }
});

test('UAE only: no other country is named in the unit files', () => {
  const bad = /Saudi|Kuwait|Qatar|Egypt|Jordan|Lebanon|Bahrain|Oman|Iraq/;
  for (const [pack, c] of Object.entries(PACKS)) {
    for (const f of c.files) {
      assert.doesNotMatch(read(lib(pack, `${f}.md`)), bad, `${pack}/${f}`);
    }
  }
});

test('the craft maps mark the unit topics held with their file', () => {
  const ed = read('docs/assessment/craft-map/arabic-editor-2.md');
  assert.match(ed, /Finance, Islamic finance and Sharia terms: \*\*held\*\*/);
  assert.match(ed, /Technical and product terminology: \*\*held\*\*/);
  const gr = read('docs/assessment/craft-map/gulf-reader.md');
  for (const t of ['Automotive and luxury goods', 'Eid and Hajj tone',
    'Children and parenting tone', 'Historical references and heritage']) {
    assert.match(gr,
        new RegExp(`${t}: \\*\\*held\\*\\*[\\s\\S]{0,160}library/g4`), t);
  }
});
