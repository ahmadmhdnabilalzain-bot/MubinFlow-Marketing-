// LEDGER 4tn: every banned-pattern gate fails on its planted fault and
// passes its clean sample, so no gate in the register is a name only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RULE_GATES } from './lib/rules-gates-ui.mjs';

test('gate ids are unique and each has its samples', () => {
  const ids = RULE_GATES.map((g) => g.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const g of RULE_GATES) {
    assert.ok(g.text && g.fault?.text && g.clean?.text, g.id);
    assert.ok(g.exts.includes(g.fault.ext), `${g.id} fault ext`);
  }
});

for (const g of RULE_GATES) {
  test(`${g.id} fails its planted fault and passes the clean text`, () => {
    const run = (s) => g.detect({ text: s.text, ext: s.ext,
      rel: s.rel ?? `x${s.ext}` });
    assert.ok(run(g.fault).length > 0, `${g.id}: fault not found`);
    assert.deepEqual(run(g.clean), [], `${g.id}: clean text flagged`);
  });
}

// the refinements that keep a gate from flagging what the rules allow
const run = (id, text, ext, rel) => RULE_GATES.find((g) => g.id === id)
  .detect({ text, ext, rel: rel ?? `x${ext}` });

test('share-meta: an offline stub with no share intent is not asked', () => {
  assert.deepEqual(run('share-meta', '<html><head><title>Offline</title>'
    + '</head></html>', '.html'), []);
});

test('bounce: a live-state pulse that stops under reduced motion', () => {
  const live = '<i className="animate-pulse motion-reduce:animate-none"/>';
  assert.deepEqual(run('bounce', live, '.tsx'), []);
  assert.equal(run('bounce', '<i className="animate-pulse"/>', '.tsx')
    .length, 1);
});

test('tailwind forms of select, hover and image size pass', () => {
  assert.deepEqual(run('select-arrow', '<select className="appearance-none">'
    + '</select>', '.tsx'), []);
  assert.deepEqual(run('hover-state', '.btn{padding:8px}\n/* hover:bg-x */',
    '.css'), []);
  assert.deepEqual(run('img-size', '<img src="a" alt="" className='
    + '"aspect-[4/3] w-full">', '.tsx'), []);
});

test('frontend-secrets: a run script is not shipped code', () => {
  const k = 'const k = "sk-aaaaaaaaaaaaaaaaaaaaaaaa"';
  assert.deepEqual(run('frontend-secrets', k, '.ts',
    'apps/web/scripts/a.ts'), []);
  assert.equal(run('frontend-secrets', k, '.ts', 'apps/web/src/a.ts')
    .length, 1);
});

test('scroll-lock: a body overflow set in script holds the page', () => {
  const dlg = '<dialog aria-modal="true"></dialog>';
  assert.deepEqual(run('scroll-lock', `${dlg}\ndocument.body.style.overflow`
    + ' = open ? "hidden" : "";', '.tsx'), []);
  assert.equal(run('scroll-lock', dlg, '.tsx').length, 1);
});

test('elevation and accent gates leave rings and status colours alone', () => {
  const ring = Array.from({ length: 5 }, (_, i) => `.r${i}{box-shadow:0 0 `
    + `0 ${i + 1}px #0001}`).join('');
  assert.deepEqual(run('elevation-levels', `<style>${ring}</style>`, '.css'),
    []);
  assert.deepEqual(run('accent-count', ':root{--danger:#ff2d55;--ok:'
    + '#22c55e;--accent:#c9a24a;--warn-bg:#3b82f6}', '.css'), []);
});

test('hover-state and form-fields keep to what the rules ask', () => {
  assert.deepEqual(run('form-fields', `<form><select></select>${
    '<input name="q">'.repeat(8)}</form>`, '.html'), []);
});
