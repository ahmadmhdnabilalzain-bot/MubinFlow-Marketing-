// Checks that unit M7 landed (LEDGER 4gt, 4gw, 4gx): graphic-designer and
// business-kit library/m7, scripts, evals, sources, router items
// and craft-map lines. It tests only its own work.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkSignature } from
  '../skills/business-kit/scripts/signature-check.mjs';
import { check } from
  '../skills/graphic-designer/scripts/store-shot-check.mjs';

const read = (p) => fs.readFileSync(p, 'utf8');
/** Retired ids must be neither listed nor cited. */
export const retiredStillUsed = (gone, src, text) => Object.keys(gone)
  .filter((i) => new RegExp(`^## S${i}$`, 'm').test(src)
    || new RegExp(`S${i}\\b`).test(text));
test('planted: a retired id that is still cited fails', () => {
  assert.deepEqual(retiredStillUsed({ 1: 'x' }, '## S1\n', 'see S1'),
    ['1']);
  assert.deepEqual(retiredStillUsed({ 1: 'x' }, '', 'none'), []);
});
const PACKS = {
  gd: {
    pack: 'skills/graphic-designer',
    topics: ['composition-and-proportion', 'choosing-format-medium-finish',
      'choosing-image-source', 'store-screenshots', 'variable-fonts',
      'brand-guidelines-authoring', 'uae-print-and-sign-market',
      'adobe-affinity-and-image-tools'],
    playbook: 'brief-to-handin',
    ids: [10600, 10609],
    // retired with the other generators (R3): the FLUX licence page
    retired: { 10607: 'FLUX licence: other generators are not taught' },
    evals: 'evals/graphic-designer/m7-questions.md',
    map: 'docs/assessment/craft-map/graphic-designer.md',
  },
  kit: {
    pack: 'skills/business-kit',
    min: 28,
    retired: { 10650: 'e-invoicing layout: not a thing we make' },
    topics: ['guideline-to-kit',
      'email-signature-clients', 'arabic-in-office-tools',
      'preflight-profiles', 'choosing-process-and-finish-by-item',
      'dtp-tools-and-dielines'],
    playbook: 'guideline-to-proof',
    ids: [10650, 10657],
    evals: 'evals/business-kit/m7-questions.md',
    map: 'docs/assessment/craft-map/business-kit.md',
  },
};

for (const [k, c] of Object.entries(PACKS)) {
  const lib = `${c.pack}/library/m7`;
  const all = [...c.topics, c.playbook, 'index'];

  test(`${k}: every file exists and ends with Choosing`, () => {
    for (const n of all.filter((x) => x !== 'index')) {
      const t = read(`${lib}/${n}.md`);
      assert.match(t, /^## Choosing$/m, `${n} Choosing`);
      assert.match(t, /Quality gate|## Quality gate/, `${n} gate`);
    }
    assert.ok(fs.existsSync(`${lib}/index.md`));
  });

  test(`${k}: the playbook has an invented worked example`, () => {
    const t = read(`${lib}/${c.playbook}.md`);
    assert.match(t, /^## Worked example \(invented\)$/m);
    assert.match(t, /^## Steps$/m);
  });

  test(`${k}: sources are listed and cited`, () => {
    const src = read(`${c.pack}/sources.md`);
    const text = all.map((n) => read(`${lib}/${n}.md`)).join('\n');
    const gone = c.retired ?? {};
    assert.deepEqual(retiredStillUsed(gone, src, text), []);
    for (let i = c.ids[0]; i <= c.ids[1]; i++) {
      if (gone[i]) continue;
      assert.match(src, new RegExp(`^## S${i}$`, 'm'), `S${i} listed`);
      assert.match(text, new RegExp(`S${i}\\b`), `S${i} cited`);
    }
  });

  test(`${k}: the evals have 30 keyed questions, experts, selections`,
    () => {
      const t = read(c.evals);
      const n = (t.match(/^### Q\d+$/gm) || []).length;
      assert.ok(n >= (c.min ?? 30), `${n} questions`);
      assert.equal((t.match(/^Expected:/gm) || []).length, n);
      assert.ok((t.match(/Level: expert/g) || []).length * 3 >= n);
      assert.ok((t.match(/Selection\./g) || []).length >= 6);
    });

  test(`${k}: router item exists and SKILL.md stays within 250 lines`, () => {
    const s = read(`${c.pack}/SKILL.md`);
    assert.match(s, /library\/m7\/index\.md/);
    assert.ok(s.trimEnd().split('\n').length <= 250);
  });

  test(`${k}: craft map has no thin or missing topic line`, () => {
    const m = read(c.map);
    assert.match(m, /- Thin: 0\n- Missing: 0/);
    assert.match(m, /library\/m7\//);
  });
}

test('the signature script passes a good file and fails an image', () => {
  assert.equal(checkSignature(
    '<table width="400"><tr><td>Name, Sales Manager</td></tr></table>').ok,
  true);
  assert.equal(checkSignature(
    '<img src="a.png" alt="x" width="500" height="80">').ok, false);
});

test('the store script passes one size and fails an alpha file', () => {
  assert.equal(check('apple', 'ipad13', 2064, 2752).ok, true);
  assert.equal(check('apple', 'ipad13', 2064, 2752, { alpha: true }).ok,
    false);
});
